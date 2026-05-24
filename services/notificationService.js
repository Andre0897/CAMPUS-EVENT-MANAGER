const bus = require('../eventBus');

bus.on('userRegistered', ({ user }) => {
  console.log(`Confirmation sent to ${user}`);
});

bus.on('sendReminder', ({ user, eventId }) => {
  console.log(`Reminder → ${user} for event ${eventId}`);
});