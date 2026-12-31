// React CDN se aaya hai, isliye import ki jagah seedha nikaal lete hain
const { useState, useEffect } = React;

const CATEGORIES = ['Pani', 'Bijli', 'Sadak', 'Safai', 'Swasthya', 'Other'];

// kitne din ho gaye
function daysBetween(from, to) {
  const diff = new Date(to) - new Date(from);
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

// ---------------- Component 1: Gaon ki report ----------------
function Stats({ complaints }) {
  const total = complaints.length;
  const solved = complaints.filter((c) => c.status === 'Solved');
  const pending = total - solved.length;

  // solve hone me average kitne din lage
  let avgDays = 0;
  if (solved.length > 0) {
    let sum = 0;
    solved.forEach(function (c) {
      sum += (new Date(c.solvedAt) - new Date(c.createdAt)) / (1000 * 60 * 60 * 24);
    });
    avgDays = (sum / solved.length).toFixed(1);
  }

  // category wise count
  const counts = CATEGORIES.map(function (cat) {
    return { name: cat, count: complaints.filter((c) => c.category === cat).length };
  });
  const maxCount = Math.max(1, ...counts.map((x) => x.count));

  return (
    <div className="card">
      <h3>Gaon ki report</h3>

      <div className="numbers">
        <div><b>{total}</b><span>Total</span></div>
        <div><b>{pending}</b><span>Pending</span></div>
        <div><b>{solved.length}</b><span>Solved</span></div>
        <div><b>{avgDays}</b><span>Avg din (solve)</span></div>
      </div>

      {counts.map(function (x) {
        return (
          <div key={x.name} className="bar-row">
            <span className="bar-name">{x.name}</span>
            <div className="bar-bg">
              <div className="bar" style={{ width: (x.count / maxCount) * 100 + '%' }}></div>
            </div>
            <span>{x.count}</span>
          </div>
        );
      })}
    </div>
  );
}

// ---------------- Component 2: Complaint form ----------------
function ComplaintForm({ onAdd }) {
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [category, setCategory] = useState('Pani');
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);

  // bolkar likhna (Chrome ka built-in voice feature, Hindi me)
  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Is browser me voice nahi chalta. Chrome use karo.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN';

    recognition.onstart = function () {
      setListening(true);
    };
    recognition.onend = function () {
      setListening(false);
    };
    recognition.onresult = function (event) {
      const spoken = event.results[0][0].transcript;
      setText(function (old) {
        return old ? old + ' ' + spoken : spoken;
      });
    };

    recognition.start();
  }

  function handleSubmit(e) {
    e.preventDefault();
    onAdd({ name: name, area: area, category: category, text: text });
    setText('');
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3>Nayi samasya batao</h3>

      <div className="row">
        <input
          placeholder="Aapka naam (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          placeholder="Mohalla / Ward"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          required
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map(function (cat) {
            return <option key={cat} value={cat}>{cat}</option>;
          })}
        </select>
      </div>

      <textarea
        placeholder="Samasya likho ya mic dabakar bolo..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        required
      />

      <div className="row">
        <button type="button" onClick={startVoice}>
          {listening ? 'Sun raha hoon...' : '🎤 Bolkar likho'}
        </button>
        <button type="submit" className="primary">Complaint bhejo</button>
      </div>
    </form>
  );
}

// ---------------- Component 3: Ek complaint ka card ----------------
function ComplaintCard({ complaint, hasVoted, isAdmin, onUpvote, onStatus, onDelete }) {
  const c = complaint;

  let daysText = '';
  if (c.status === 'Solved') {
    daysText = daysBetween(c.createdAt, c.solvedAt) + ' din me solve hua';
  } else {
    daysText = daysBetween(c.createdAt, new Date()) + ' din se pending';
  }

  // jiske 5 ya zyada upvote ho wo "Zaroori" hai
  const urgent = c.upvotes >= 5 && c.status !== 'Solved';

  // WhatsApp pe share karne ka link
  const message = 'Gaon Jan Awaaz Setu: ' + c.area + ' me ' + c.category + ' ki samasya - ' + c.text;
  const whatsappLink = 'https://wa.me/?text=' + encodeURIComponent(message);

  return (
    <div className={urgent ? 'card urgent' : 'card'}>
      <div className="top">
        <span className="tag">{c.category}</span>
        <span className="tag area">{c.area}</span>
        <span className={'status ' + c.status.replace(' ', '')}>{c.status}</span>
        {urgent && <span className="tag red">Zaroori</span>}
      </div>

      <p className="text">{c.text}</p>
      <p className="small-text">{c.name} • {daysText}</p>

      <div className="row">
        <button onClick={() => onUpvote(c._id)} disabled={hasVoted}>
          {hasVoted ? '✔ Aapne vote diya' : '👍 Mujhe bhi ye problem hai'} ({c.upvotes})
        </button>
        <a href={whatsappLink} target="_blank" rel="noreferrer" className="share">
          WhatsApp pe bhejo
        </a>
      </div>

      {isAdmin && (
        <div className="row admin">
          <select value={c.status} onChange={(e) => onStatus(c._id, e.target.value)}>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Solved</option>
          </select>
          <button className="danger" onClick={() => onDelete(c._id)}>Delete</button>
        </div>
      )}
    </div>
  );
}

// ---------------- Main App ----------------
function App() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('Sab');
  const [pin, setPin] = useState(''); // khali = gaon wala, bhara = sarpanch
  const [voted, setVoted] = useState(JSON.parse(localStorage.getItem('voted') || '[]'));

  // page khulte hi complaints lao
  useEffect(function () {
    loadComplaints();
  }, []);

  async function loadComplaints() {
    const res = await fetch('/api/complaints');
    const data = await res.json();
    setComplaints(data);
  }

  async function addComplaint(newComplaint) {
    await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newComplaint)
    });
    loadComplaints();
  }

  async function upvote(id) {
    // ek banda ek complaint pe ek hi baar vote kare
    if (voted.includes(id)) {
      return;
    }
    await fetch('/api/complaints/' + id + '/upvote', { method: 'PATCH' });

    const newVoted = [...voted, id];
    setVoted(newVoted);
    localStorage.setItem('voted', JSON.stringify(newVoted));
    loadComplaints();
  }

  async function changeStatus(id, status) {
    await fetch('/api/complaints/' + id + '/status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-pin': pin },
      body: JSON.stringify({ status: status })
    });
    loadComplaints();
  }

  async function deleteComplaint(id) {
    await fetch('/api/complaints/' + id, {
      method: 'DELETE',
      headers: { 'x-pin': pin }
    });
    loadComplaints();
  }

  async function sarpanchLogin() {
    const enteredPin = window.prompt('Sarpanch PIN daalo:');
    if (!enteredPin) {
      return;
    }
    const res = await fetch('/api/admin-check', { headers: { 'x-pin': enteredPin } });
    if (res.ok) {
      setPin(enteredPin);
    } else {
      alert('PIN galat hai');
    }
  }

  // filter lagao
  let shown = complaints;
  if (filter !== 'Sab') {
    shown = complaints.filter((c) => c.category === filter);
  }

  // sorting: solved sabse neeche, baaki me jiske upvote zyada wo upar
  shown = [...shown].sort(function (a, b) {
    if ((a.status === 'Solved') !== (b.status === 'Solved')) {
      return a.status === 'Solved' ? 1 : -1;
    }
    return b.upvotes - a.upvotes;
  });

  return (
    <div className="page">
      <header>
        <h1>Gaon Jan Awaaz Setu</h1>
        <p>Gaon ki samasya, sabki awaaz</p>
        {pin ? (
          <button className="small" onClick={() => setPin('')}>
            Sarpanch Mode: ON (logout)
          </button>
        ) : (
          <button className="small" onClick={sarpanchLogin}>
            Sarpanch Login
          </button>
        )}
      </header>

      <Stats complaints={complaints} />

      <ComplaintForm onAdd={addComplaint} />

      <div className="filters">
        {['Sab', ...CATEGORIES].map(function (cat) {
          return (
            <button
              key={cat}
              className={filter === cat ? 'chip active' : 'chip'}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {shown.length === 0 && <p className="empty">Abhi koi complaint nahi hai.</p>}

      {shown.map(function (c) {
        return (
          <ComplaintCard
            key={c._id}
            complaint={c}
            hasVoted={voted.includes(c._id)}
            isAdmin={pin !== ''}
            onUpvote={upvote}
            onStatus={changeStatus}
            onDelete={deleteComplaint}
          />
        );
      })}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
