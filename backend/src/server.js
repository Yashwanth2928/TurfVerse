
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

app.listen(PORT, () => {
  console.log(`TurfVerse server running on http://localhost:${PORT}`);
});
