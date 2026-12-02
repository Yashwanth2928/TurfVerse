
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const supabase = require("./config/supabase");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Backend test
app.get("/", (req, res) => {
  res.send("Welcome to TurfVerse Backend! Server is running.");
});

// Supabase database test
app.get("/api/test-db", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("turfs")
      .select("id")
      .limit(1);

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }

    res.json({
      success: true,
      message: "TurfVerse connected to Supabase successfully!",
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


 // Get all active turfs
app.get("/api/turfs", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("turfs")
      .select("*")
      .eq("is_active", true);

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get available refreshments
app.get("/api/refreshments", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("refreshments")
      .select("*")
      .eq("is_available", true);

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error("Refreshments error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});



// Get bookings for a specific user
app.get("/api/bookings/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        turfs (
          name,
          location
        )
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    console.error("Fetch bookings error:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Cancel a booking
app.patch("/api/bookings/:bookingId/cancel", async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    const { data, error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", bookingId)
      .eq("user_id", user_id)
      .eq("status", "pending")
      .select()
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or cannot be cancelled"
      });
    }

    res.json({
      success: true,
      message: "Booking cancelled successfully",
      data
    });

  } catch (error) {
    console.error("Cancel booking error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create a booking
app.post("/api/bookings", async (req, res) => {
  try {
    const {
      user_id,
      turf_id,
      start_time,
      end_time,
      total_price
    } = req.body;

    if (!turf_id || !start_time || !end_time || total_price == null) {
      return res.status(400).json({
        success: false,
        message: "Missing required booking details"
      });
    }

    const { data, error } = await supabase
      .from("bookings")
      .insert([{
        user_id: user_id || null,
        turf_id,
        start_time,
        end_time,
        total_price,
        status: "pending"
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data
    });
  } catch (error) {
    console.error("Booking error:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// Place a refreshment order
app.post("/api/orders", async (req, res) => {
  try {
    const { user_id, items } = req.body;

    if (!user_id || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "User ID and cart items are required"
      });
    }

    // Get current refreshment prices from database
    const ids = [...new Set(items.map(item => item.refreshment_id))];

    if (items.some(item =>
      !item.refreshment_id ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    )) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart items"
      });
    }

    const { data: refreshments, error: fetchError } = await supabase
      .from("refreshments")
      .select("id, price")
      .in("id", ids)
      .eq("is_available", true);

    if (fetchError) throw fetchError;

    if (!refreshments || refreshments.length !== ids.length) {
      return res.status(400).json({
        success: false,
        message: "Some refreshments are unavailable"
      });
    }

    const orderItems = items.map(item => {
      const refreshment = refreshments.find(
        r => r.id === item.refreshment_id
      );

      return {
        refreshment_id: item.refreshment_id,
        quantity: item.quantity,
        unit_price: refreshment.price
      };
    });

    const total_price = orderItems.reduce(
      (sum, item) => sum + item.unit_price * item.quantity,
      0
    );

    // Save order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert([{
        user_id,
        total_price,
        status: "pending"
      }])
      .select()
      .single();

    if (orderError) throw orderError;

    // Save order items
    const rows = orderItems.map(item => ({
      order_id: order.id,
      ...item
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(rows);

    if (itemsError) {
      await supabase.from("orders").delete().eq("id", order.id);
      throw itemsError;
    }

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order
    });

  } catch (error) {
    console.error("Order error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// Get order history for a specific user
app.get("/api/orders/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items (
          *,
          refreshments (
            name
          )
        )
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data
    });

  } catch (error) {
    console.error("Order history error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// Admin access verification
async function requireAdmin(req, res, next) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please log in"
      });
    }

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        message: "Invalid login"
      });
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .single();

    console.log("Admin profile:", profile);
console.log("Profile error:", error);

if (error || !profile || profile.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required"
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}

// Get all bookings (admin)
app.get("/api/admin/bookings", requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select(`*, turfs(name, location)`)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all orders (admin)
app.get("/api/admin/orders", requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items(
          *,
          refreshments(name)
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update booking status (admin)
app.patch("/api/admin/bookings/:id/status", requireAdmin, async (req, res) => {
  try {
    const allowed = ["pending", "confirmed", "cancelled", "completed"];
    const { status } = req.body;

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status"
      });
    }

    const { data, error } = await supabase
      .from("bookings")
      .update({ status })
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update order status (admin)
app.patch("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    const allowed = ["pending", "processing", "completed", "cancelled"];
    const { status } = req.body;

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    const { data, error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


app.listen(PORT, () => {
  console.log(`TurfVerse server running on http://localhost:${PORT}`);
});
