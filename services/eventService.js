const db = require('../db');
const bus = require('../eventBus');

exports.getEvents = (req, res) => {
  db.query("SELECT * FROM events", (err, results) => {
    if (err) {
      console.log(err);
      return res.json([]);
    }
    res.json(results);
  });
};

exports.addEvent = (req, res) => {
  const { name, date, description } = req.body;

  if (!name || !date || !description) {
    return res.json({ message: "Missing fields" });
  }

  db.query(
    "INSERT INTO events (name, date, description) VALUES (?, ?, ?)",
    [name, date, description],
    (err) => {
      if (err) {
        console.log(err);
        return res.json({ message: "Error adding event" });
      }

      res.json({ message: "Event added!" });
    }
  );
};

exports.deleteEvent = (req, res) => {
  const { id } = req.body;

  if (!id) return res.json({ message: "Missing event ID" });

  // remove registrations first
  db.query("DELETE FROM registrations WHERE eventId = ?", [id], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Error clearing registrations" });
    }

    db.query("DELETE FROM events WHERE id = ?", [id], (err2, result) => {
      if (err2) {
        console.log(err2);
        return res.status(500).json({ message: "Error deleting event" });
      }

      if (result.affectedRows === 0) {
        return res.json({ message: "Event not found" });
      }

      res.json({ message: "Event deleted successfully" });
    });
  });
};

exports.registerUser = (req, res) => {
  const { user, eventId } = req.body;

  if (!user || !eventId) {
    return res.status(400).json({ message: "Missing data" });
  }

  db.query(
    "INSERT INTO registrations (user, eventId) VALUES (?, ?)",
    [user, eventId],
    (err) => {
      if (err) {
        console.log(err);
        return res.json({ message: "Error registering" });
      }

      bus.emit('userRegistered', { user, eventId });

      setTimeout(() => {
        bus.emit('sendReminder', { user, eventId });
      }, 5000);

      res.json({ message: "Registered!" });
    }
  );
};

exports.getRegistrations = (req, res) => {
  db.query(
    "SELECT * FROM registrations ORDER BY eventId ASC",
    (err, results) => {
      if (err) {
        console.log(err);
        return res.json([]);
      }
      res.json(results);
    }
  );
};

exports.unregisterEvent = (req, res) => {
  const { user, eventId } = req.body;

  if (!user || !eventId) {
    return res.status(400).json({ message: "Missing data" });
  }

  db.query(
    "DELETE FROM registrations WHERE user = ? AND eventId = ?",
    [user, eventId],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Error unregistering" });
      }

      if (result.affectedRows === 0) {
        return res.json({ message: "Registration not found" });
      }

      res.json({ message: "Unregistered successfully!" });
    }
  );
};

exports.removeStudent = (req, res) => {
  const { user, eventId } = req.body;

  if (!user || !eventId) {
    return res.status(400).json({ message: "Missing data" });
  }

  db.query(
    "DELETE FROM registrations WHERE user = ? AND eventId = ?",
    [user, eventId],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Error removing student" });
      }

      res.json({ message: "Student removed from event" });
    }
  );
};

exports.getUserRegistrations = (req, res) => {
  const username = req.query.user;

  const sql = `
    SELECT r.eventId, e.name 
    FROM registrations r 
    JOIN events e ON r.eventId = e.id 
    WHERE r.user = ?
  `;

  db.query(sql, [username], (err, results) => {
    if (err) {
      console.log(err);
      return res.json([]);
    }
    res.json(results);
  });
};

exports.submitRequest = (req, res) => {
  const {
    student_name,
    event_name,
    event_date,
    event_description
  } = req.body;

  if (!student_name || !event_name || !event_date || !event_description) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const sql = `
    INSERT INTO event_requests 
    (student_name, event_name, event_date, event_description)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql,
    [student_name, event_name, event_date, event_description],
    (err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Error submitting request" });
      }

      res.json({ message: "Request sent to admin!" });
    }
  );
};

exports.getRequests = (req, res) => {
  db.query("SELECT * FROM event_requests", (err, results) => {
    if (err) {
      console.log(err);
      return res.json([]);
    }
    res.json(results);
  });
};

exports.deleteRequest = (req, res) => {
  const { id } = req.body;

  db.query(
    "DELETE FROM event_requests WHERE id = ?",
    [id],
    (err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Error deleting request" });
      }

      res.json({ message: "Request removed" });
    }
  );
};

exports.acceptRequest = (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ message: "Missing request ID" });
  }

  db.query(
    "SELECT * FROM event_requests WHERE id = ?",
    [id],
    (err, results) => {

      if (err) {
        console.log(err);
        return res.status(500).json({ message: "DB error" });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: "Request not found" });
      }

      const r = results[0];

      db.query(
        "INSERT INTO events (name, date, description) VALUES (?, ?, ?)",
        [r.event_name, r.event_date, r.event_description],
        (err2) => {

          if (err2) {
            console.log(err2);
            return res.status(500).json({ message: "Failed to add event" });
          }

          db.query(
            "DELETE FROM event_requests WHERE id = ?",
            [id],
            (err3) => {

              if (err3) {
                console.log(err3);
                return res.status(500).json({ message: "Event added but request not deleted" });
              }

              res.json({ message: "Request accepted and event created!" });
            }
          );
        }
      );
    }
  );
};