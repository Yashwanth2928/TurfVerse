
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import supabase from "../supabase";

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let channel;

    const setupNotifications = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      const addNotification = (message) => {
        setNotifications((previous) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            message,
            time: new Date().toLocaleTimeString()
          },
          ...previous
        ]);
      };

      channel = supabase
        .channel(`notifications-${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "bookings",
            filter: `user_id=eq.${user.id}`
          },
          () => addNotification("Your turf booking has been created!")
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "bookings",
            filter: `user_id=eq.${user.id}`
          },
          (payload) => addNotification(
            `Booking status updated to ${payload.new.status}.`
          )
        )
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "orders",
            filter: `user_id=eq.${user.id}`
          },
          () => addNotification("Your refreshment order has been placed!")
        )
        .subscribe();
    };

    setupNotifications();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="notification-wrapper">
      <button
        className="notification-button"
        onClick={() => setOpen(!open)}
        title="Notifications"
      >
        <Bell size={21} />
        {notifications.length > 0 && (
          <span className="notification-count">
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div className="notification-dropdown">
          <div className="notification-heading">
            <strong>Notifications</strong>
            <button onClick={() => setNotifications([])}>
              Clear
            </button>
          </div>

          {notifications.length === 0 ? (
            <p className="no-notifications">
              No new notifications
            </p>
          ) : (
            notifications.map((item) => (
              <div className="notification-item" key={item.id}>
                <p>{item.message}</p>
                <small>{item.time}</small>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
