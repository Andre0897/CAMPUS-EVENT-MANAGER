checkAuth();

function checkAuth() {
  const user = localStorage.getItem('user');

  if (!user && !window.location.pathname.includes('index.html')) {
    window.location.href = "index.html";
  }
}

function registerUser() {
  const username = document.getElementById('user').value;
  const password = document.getElementById('pass').value;

  fetch('/registerUser', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
    .then(res => res.json())
    .then(data => alert(data.message));
}

function login() {
  const username = document.getElementById('user').value;
  const password = document.getElementById('pass').value;

  fetch('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);

      if (data.user) {
        localStorage.setItem('user', data.user);

        if (data.role === "admin") {
          window.location.href = "dashboard.html";
        } else {
          window.location.href = "user.html";
        }
      }
    });
}

function logout() {
  localStorage.removeItem('user');
  alert("Logged out");
  window.location.href = "index.html";
}


function addEvent() {
  const name = document.getElementById('ename').value;
  const date = document.getElementById('edate').value;
  const description = document.getElementById('edesc').value;

  fetch('/addEvent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, date, description })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);

      document.getElementById('ename').value = '';
      document.getElementById('edate').value = '';
      document.getElementById('edesc').value = '';

      loadEvents();
    });
}

function loadEvents() {
  fetch('/events')
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('events');
      if (!list) return;

      list.innerHTML = '';

      const isAdmin = window.location.pathname.includes('dashboard');
      const user = localStorage.getItem('user');

      fetch(`/userRegistrations?user=${user}`)
        .then(res => res.json())
        .then(regs => {

          const registeredIds = regs.map(r => r.eventId);

          data.forEach(e => {

            const isRegistered = registeredIds.includes(e.id);

            let actionBtn = '';

            if (!isAdmin) {
              actionBtn = isRegistered
                ? `<button type="button" onclick="unregisterEvent('${e.id}')" style="background:red;color:white;">
                     Unregister
                   </button>`
                : `<button type="button" onclick="registerEvent('${e.id}')">
                     Register
                   </button>`;
            }

            const deleteBtn = isAdmin
              ? `<button type="button" onclick="removeEvent('${e.id}')">Delete</button>`
              : '';

            list.innerHTML += `
              <li>
                <strong>ID: ${e.id}</strong><br>
                <strong>${e.name}</strong> - ${e.date}

                <div id="desc-${e.id}" style="display:none;margin-top:5px;">
                  ${e.description || ""}
                </div>

                <div style="margin-top:5px;display:flex;gap:8px;">
                  <button type="button" onclick="toggleDesc('${e.id}', this)">
                    Show More
                  </button>

                  ${actionBtn}
                  ${deleteBtn}
                </div>
              </li>
            `;
          });
        });
    });
}

function removeEvent(id) {
  fetch('/deleteEvent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      loadEvents();
      loadRegs();
    });
}

function toggleDesc(id, btn) {
  const box = document.getElementById(`desc-${id}`);

  if (box.style.display === "none") {
    box.style.display = "block";
    btn.innerText = "Show Less";
  } else {
    box.style.display = "none";
    btn.innerText = "Show More";
  }
}

function sendRequest() {
  const student_name = localStorage.getItem('user');
  const event_name = document.getElementById('reqName').value;
  const event_date = document.getElementById('reqDate').value;
  const event_description = document.getElementById('reqDesc').value;

  fetch('/submitRequest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      student_name,
      event_name,
      event_date,
      event_description
    })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);

      document.getElementById('reqName').value = '';
      document.getElementById('reqDate').value = '';
      document.getElementById('reqDesc').value = '';
    });
}

function registerEvent(eventId) {
  const user = localStorage.getItem('user');

  fetch('/registerEvent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user, eventId })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      loadEvents();
      loadMyRegistrations();
    });
}

function unregisterEvent(eventId) {
  const user = localStorage.getItem('user');

  fetch('/unregisterEvent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user, eventId })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      loadEvents();
      loadMyRegistrations();
    });
}

function loadRegs() {
  fetch('/registrations')
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('regs');
      if (!list) return;

      list.innerHTML = '';

      data.forEach(r => {
        list.innerHTML += `
          <li>
            <strong>${r.user}</strong> → Event ID: ${r.eventId}

            <button type="button" onclick="removeStudent('${r.user}', '${r.eventId}')"
              style="background:red;color:white;margin-left:10px;">
              Remove Student
            </button>
          </li>
        `;
      });
    });
}

function removeStudent(user, eventId) {
  fetch('/unregisterEvent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user, eventId })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      loadRegs();
    });
}


function loadMyRegistrations() {
  const user = localStorage.getItem('user');

  fetch(`/userRegistrations?user=${user}`)
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('myRegs');
      if (!list) return;

      list.innerHTML = '';

      data.forEach(r => {
        list.innerHTML += `
          <li>
            ${r.name} (Event ID: ${r.eventId})
          </li>
        `;
      });
    });
}

function loadRequests() {
  fetch('/getRequests')
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById('eventRequests');
      if (!list) return;

      list.innerHTML = '';

      data.forEach(r => {
        list.innerHTML += `
          <li>
            <strong>${r.student_name}</strong><br>
            ${r.event_name} (${r.event_date})

            <div id="req-${r.id}" style="display:none;margin-top:5px;">
              ${r.event_description || ""}
            </div>

            <div style="margin-top:8px;display:flex;gap:8px;">
              <button onclick="toggleRequestDesc(${r.id}, this)">
                Show More
              </button>

              <button onclick="acceptRequest(${r.id})" style="background:green;color:white;">
                Accept
              </button>

              <button onclick="removeRequest(${r.id})" style="background:red;color:white;">
                Dismiss
              </button>
            </div>
          </li>
        `;
      });
    });
}

function toggleRequestDesc(id, btn) {
  const box = document.getElementById(`req-${id}`);

  if (box.style.display === "none") {
    box.style.display = "block";
    btn.innerText = "Show Less";
  } else {
    box.style.display = "none";
    btn.innerText = "Show More";
  }
}

function acceptRequest(id) {
  fetch('/acceptRequest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      loadRequests();
      loadEvents();
    });
}

function removeRequest(id) {
  fetch('/deleteRequest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      loadRequests();
    });
}

if (window.location.pathname.includes('dashboard')) {
  loadEvents();
  loadRegs();
  loadRequests();
}

if (window.location.pathname.includes('user')) {
  loadEvents();
  loadMyRegistrations();
}