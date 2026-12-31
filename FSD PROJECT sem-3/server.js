const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = 3000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/gaonawaaz';
const ADMIN_PIN = '1234'; 

app.use(express.json()); 


const complaintSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Anonymous' },
    area: { type: String, required: true },
    category: {
      type: String,
      enum: ['Pani', 'Bijli', 'Sadak', 'Safai', 'Swasthya', 'Other'],
      default: 'Other'
    },
    text: { type: String, required: true },
    upvotes: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Solved'],
      default: 'Pending'
    },
    solvedAt: { type: Date, default: null }
  },
  { timestamps: true } 
);

const Complaint = mongoose.model('Complaint', complaintSchema);


function checkAdmin(req, res, next) {
  if (req.headers['x-pin'] !== ADMIN_PIN) {
    return res.status(401).json({ error: 'Sirf sarpanch ye kar sakta hai' });
  }
  next();
}




app.get('/api/complaints', async function (req, res) {
  const list = await Complaint.find().sort({ createdAt: -1 });
  res.json(list);
});


app.post('/api/complaints', async function (req, res) {
  try {
    const complaint = await Complaint.create({
      name: req.body.name || 'Anonymous',
      area: req.body.area,
      category: req.body.category,
      text: req.body.text
    });
    res.status(201).json(complaint);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


app.patch('/api/complaints/:id/upvote', async function (req, res) {
  const complaint = await Complaint.findByIdAndUpdate(
    req.params.id,
    { $inc: { upvotes: 1 } }, 
    { new: true }
  );
  res.json(complaint);
});


app.patch('/api/complaints/:id/status', checkAdmin, async function (req, res) {
  const status = req.body.status;
  const complaint = await Complaint.findByIdAndUpdate(
    req.params.id,
    { status: status, solvedAt: status === 'Solved' ? new Date() : null },
    { new: true }
  );
  res.json(complaint);
});


app.delete('/api/complaints/:id', checkAdmin, async function (req, res) {
  await Complaint.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});


app.get('/api/admin-check', checkAdmin, function (req, res) {
  res.json({ ok: true });
});


app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'index.html'));
});
app.get('/style.css', function (req, res) {
  res.sendFile(path.join(__dirname, 'style.css'));
});
app.get('/app.js', function (req, res) {
  res.sendFile(path.join(__dirname, 'app.js'));
});


mongoose
  .connect(MONGO_URI)
  .then(function () {
    console.log('MongoDB is connected ');
    app.listen(PORT, function () {
      console.log(' Jan Awaaz Setu is running : http://localhost:' + PORT);
    });
  })
  .catch(function (err) {
    console.log('MongoDB not connected. check that mongoDB is running or not .');
    console.log(err.message);
  });
