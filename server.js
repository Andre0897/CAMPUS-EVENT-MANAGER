const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static('public'));

require('./db');

const auth = require('./services/authService');
const eventService = require('./services/eventService');
require('./services/notificationService');

app.post('/registerUser', auth.register);
app.post('/login', auth.login);

app.get('/events', eventService.getEvents);
app.post('/addEvent', eventService.addEvent);
app.post('/deleteEvent', eventService.deleteEvent);

app.post('/registerEvent', eventService.registerUser);
app.get('/registrations', eventService.getRegistrations);
app.get('/userRegistrations', eventService.getUserRegistrations);
app.post('/unregisterEvent', eventService.unregisterEvent);


app.post('/submitRequest', eventService.submitRequest);
app.get('/getRequests', eventService.getRequests);
app.post('/deleteRequest', eventService.deleteRequest);

app.post('/acceptRequest', (req, res) => {
  console.log("ACCEPT ROUTE HIT");
  console.log("BODY:", req.body);

  eventService.acceptRequest(req, res);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});