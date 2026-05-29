const express = require('express');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

const app = express();
const PORT = process.env.PORT || 3003; 

app.use(express.json());
app.use(express.static(__dirname));

const adapter = new FileSync('db.json');
const db = low(adapter);

db.defaults({ menuItems: [
    { id: "1", name: "Special Mango Juice", price: 80, category: "Juices", available: true },
    { id: "2", name: "Classic Cold Coffee", price: 100, category: "Milkshakes", available: true }
], activeOrders: [] }).write();

app.get('/api/menu', (req, res) => res.json(db.get('menuItems').value()));
app.get('/api/orders', (req, res) => res.json(db.get('activeOrders').value()));

app.post('/api/orders', (req, res) => {
    const order = {
        id: Date.now().toString(),
        table: req.body.table,
        items: req.body.items || [],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    db.get('activeOrders').push(order).write();
    res.status(201).json({ success: true });
});

app.post('/api/orders/complete', (req, res) => {
    db.get('activeOrders').remove({ id: req.body.id }).write();
    res.json({ success: true });
});

app.post('/api/menu/add', (req, res) => {
    db.get('menuItems').push({
        id: Date.now().toString(),
        name: req.body.name,
        price: parseFloat(req.body.price) || 0,
        category: req.body.category,
        available: true
    }).write();
    res.status(201).json({ success: true });
});

app.post('/api/menu/toggle', (req, res) => {
    const item = db.get('menuItems').find({ id: req.body.id }).value();
    if (item) {
        db.get('menuItems').find({ id: req.body.id }).assign({ available: !item.available }).write();
        res.json({ success: true });
    } else {
        res.status(404).json({ error: "Item missing" });
    }
});

app.post('/api/menu/delete', (req, res) => {
    db.get('menuItems').remove({ id: req.body.id }).write();
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`🔥 Juicy Day Online Engine Running Live on Port: ${PORT}`));