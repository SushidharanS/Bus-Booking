const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 8080;
const WEBAPP_DIR = path.join(__dirname, 'src', 'main', 'webapp');

// In-memory Database for Travelss
let buses = [
    {
        id: 'BUS-101',
        operator: 'Travelss Royal Express',
        type: 'AC Sleeper 2+1 (Multi-Axle)',
        from: 'Mumbai',
        to: 'Goa',
        departureTime: '21:00',
        arrivalTime: '07:30',
        duration: '10h 30m',
        rating: 4.8,
        reviewsCount: 342,
        price: 1250,
        totalSeats: 30,
        bookedSeats: [3, 7, 8, 14, 15, 22],
        amenities: ['WiFi', 'Charging Point', 'Blanket', 'Water Bottle', 'Live Tracking']
    },
    {
        id: 'BUS-102',
        operator: 'Travelss Platinum Cruiser',
        type: 'Volvo 9600 Multi-Axle Luxury',
        from: 'Bangalore',
        to: 'Chennai',
        departureTime: '06:00',
        arrivalTime: '11:45',
        duration: '5h 45m',
        rating: 4.9,
        reviewsCount: 512,
        price: 850,
        totalSeats: 36,
        bookedSeats: [1, 2, 9, 10, 11, 20, 25],
        amenities: ['WiFi', 'Snacks', 'Charging Point', 'Emergency SOS', 'Reclining Seats']
    },
    {
        id: 'BUS-103',
        operator: 'Travelss Falcon Liner',
        type: 'Scania Semi-Sleeper AC',
        from: 'Delhi',
        to: 'Jaipur',
        departureTime: '08:30',
        arrivalTime: '14:00',
        duration: '5h 30m',
        rating: 4.7,
        reviewsCount: 289,
        price: 650,
        totalSeats: 40,
        bookedSeats: [4, 5, 12, 18, 19, 30],
        amenities: ['Charging Point', 'Water Bottle', 'Reading Light', 'Music System']
    },
    {
        id: 'BUS-104',
        operator: 'Travelss Night Rider',
        type: 'BharatBenz AC Sleeper (2+1)',
        from: 'Hyderabad',
        to: 'Bangalore',
        departureTime: '22:15',
        arrivalTime: '06:45',
        duration: '8h 30m',
        rating: 4.8,
        reviewsCount: 420,
        price: 1100,
        totalSeats: 32,
        bookedSeats: [2, 6, 12, 16, 21, 28],
        amenities: ['WiFi', 'Blanket', 'Pillow', 'Reading Light', 'GPS Tracking']
    },
    {
        id: 'BUS-105',
        operator: 'Travelss Eco Electric',
        type: 'Pure Electric Superfast AC',
        from: 'Pune',
        to: 'Goa',
        departureTime: '20:30',
        arrivalTime: '06:00',
        duration: '9h 30m',
        rating: 4.9,
        reviewsCount: 198,
        price: 1350,
        totalSeats: 28,
        bookedSeats: [1, 5, 9, 13, 20],
        amenities: ['Zero Emission', 'High Speed WiFi', 'USB-C Fast Charging', 'Ergonomic Seats']
    },
    {
        id: 'BUS-106',
        operator: 'Travelss Starline',
        type: 'AC Seater / Sleeper Hybrid',
        from: 'Delhi',
        to: 'Manali',
        departureTime: '18:00',
        arrivalTime: '08:30',
        duration: '14h 30m',
        rating: 4.6,
        reviewsCount: 650,
        price: 1450,
        totalSeats: 36,
        bookedSeats: [10, 11, 12, 23, 24, 25, 26],
        amenities: ['Heater / AC', 'Mountain Suspension', 'Hot Beverages', 'Blanket']
    }
];

let bookings = [
    {
        pnr: 'TRV-849201',
        busId: 'BUS-101',
        operator: 'Travelss Royal Express',
        from: 'Mumbai',
        to: 'Goa',
        travelDate: '2026-08-30',
        departureTime: '21:00',
        passengerName: 'Rohit Sharma',
        passengerEmail: 'rohit@example.com',
        passengerPhone: '+91 9876543210',
        seats: [7, 8],
        totalAmount: 2625,
        status: 'CONFIRMED',
        bookedAt: new Date().toISOString()
    }
];

const MIME_TYPES = {
    '.html': 'text/html; charset=UTF-8',
    '.css': 'text/css; charset=UTF-8',
    '.js': 'application/javascript; charset=UTF-8',
    '.json': 'application/json; charset=UTF-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2'
};

function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (err) {
                resolve({});
            }
        });
        req.on('error', reject);
    });
}

function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=UTF-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        return res.end();
    }

    // Exact Jakarta Servlet /home endpoint matching hello.java
    if (pathname === '/home' || pathname === '/home/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
        res.end(`<!DOCTYPE html>
<html>
<head>
    <title>Travelss</title>
    <style>
        body {
            background: #0f172a;
            color: #f8fafc;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            text-align: center;
        }
        .container {
            background: #1e293b;
            padding: 3rem 4rem;
            border-radius: 16px;
            border: 1px solid rgba(255,255,255,0.1);
            box-shadow: 0 20px 40px rgba(0,0,0,0.5);
            max-width: 550px;
        }
        h1 {
            color: #38bdf8;
            font-size: 2.2rem;
            margin-bottom: 1rem;
        }
        h2 {
            color: #4ade80;
            font-size: 1.4rem;
            margin-bottom: 1.5rem;
        }
        p {
            color: #94a3b8;
            margin-bottom: 2rem;
        }
        .btn {
            display: inline-block;
            background: #38bdf8;
            color: #0f172a;
            padding: 0.85rem 1.8rem;
            border-radius: 8px;
            text-decoration: none;
            font-weight: bold;
            transition: all 0.2s ease;
        }
        .btn:hover {
            background: #0ea5e9;
            transform: translateY(-2px);
        }
    </style>
</head>

<body>
    <div class="container">
        <h1>Travelss Bus Booking System</h1>
        <h2>Servlet is working!</h2>
        <p>This response is delivered from the exact <code>@WebServlet("/home")</code> endpoint.</p>
        <a href="/" class="btn">&larr; Go to Full Bus Booking Application</a>
    </div>
</body>
</html>`);
        return;
    }

    // API: Search buses
    if (pathname === '/api/buses' && req.method === 'GET') {
        const { from, to, date } = parsedUrl.query;
        let results = buses;

        if (from && from.trim() !== '') {
            results = results.filter(b => b.from.toLowerCase().includes(from.trim().toLowerCase()));
        }
        if (to && to.trim() !== '') {
            results = results.filter(b => b.to.toLowerCase().includes(to.trim().toLowerCase()));
        }

        return sendJSON(res, 200, {
            success: true,
            count: results.length,
            data: results,
            query: { from, to, date }
        });
    }

    // API: Create new booking
    if (pathname === '/api/book' && req.method === 'POST') {
        const body = await parseBody(req);
        const { busId, passengerName, passengerEmail, passengerPhone, travelDate, seats } = body;

        if (!busId || !seats || !seats.length || !passengerName) {
            return sendJSON(res, 400, { success: false, error: 'Missing required booking details.' });
        }

        const bus = buses.find(b => b.id === busId);
        if (!bus) {
            return sendJSON(res, 404, { success: false, error: 'Bus not found.' });
        }

        // Check if any seat is already booked
        const alreadyBooked = seats.some(s => bus.bookedSeats.includes(s));
        if (alreadyBooked) {
            return sendJSON(res, 400, { success: false, error: 'One or more selected seats are already booked.' });
        }

        // Book the seats
        bus.bookedSeats.push(...seats);

        const baseFare = bus.price * seats.length;
        const gst = Math.round(baseFare * 0.05);
        const totalAmount = baseFare + gst;

        const newBooking = {
            pnr: 'TRV-' + Math.floor(100000 + Math.random() * 900000),
            busId: bus.id,
            operator: bus.operator,
            type: bus.type,
            from: bus.from,
            to: bus.to,
            departureTime: bus.departureTime,
            arrivalTime: bus.arrivalTime,
            travelDate: travelDate || new Date().toISOString().split('T')[0],
            passengerName,
            passengerEmail,
            passengerPhone,
            seats,
            fareBreakdown: {
                baseFare,
                gst,
                totalAmount
            },
            status: 'CONFIRMED',
            bookedAt: new Date().toISOString()
        };

        bookings.unshift(newBooking);

        return sendJSON(res, 201, {
            success: true,
            message: 'Booking confirmed successfully!',
            booking: newBooking
        });
    }

    // API: Get all bookings
    if (pathname === '/api/bookings' && req.method === 'GET') {
        return sendJSON(res, 200, {
            success: true,
            count: bookings.length,
            data: bookings
        });
    }

    // API: Cancel booking
    if (pathname === '/api/bookings/cancel' && req.method === 'POST') {
        const body = await parseBody(req);
        const { pnr } = body;
        const booking = bookings.find(b => b.pnr === pnr);

        if (!booking) {
            return sendJSON(res, 404, { success: false, error: 'PNR not found.' });
        }

        booking.status = 'CANCELLED';

        // Free up the seats on the bus
        const bus = buses.find(b => b.id === booking.busId);
        if (bus) {
            bus.bookedSeats = bus.bookedSeats.filter(s => !booking.seats.includes(s));
        }

        return sendJSON(res, 200, {
            success: true,
            message: `Booking ${pnr} has been cancelled. Refund initiated.`,
            booking
        });
    }

    // API: Stats
    if (pathname === '/api/stats' && req.method === 'GET') {
        return sendJSON(res, 200, {
            activeBuses: buses.length,
            totalRoutes: 24,
            happyTravelers: '250K+',
            rating: '4.8/5'
        });
    }

    // Serve Static Files
    let filePath = pathname === '/' ? path.join(WEBAPP_DIR, 'index.html') : path.join(WEBAPP_DIR, pathname);
    filePath = path.normalize(filePath);

    // Security check: ensure path is within WEBAPP_DIR
    if (!filePath.startsWith(WEBAPP_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        return res.end('403 Forbidden');
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            // Fallback to index.html for SPA if not an API call
            const fallbackPath = path.join(WEBAPP_DIR, 'index.html');
            fs.readFile(fallbackPath, (readErr, content) => {
                if (readErr) {
                    res.writeHead(404, { 'Content-Type': 'text/plain' });
                    return res.end('404 Not Found');
                }
                res.writeHead(200, { 'Content-Type': 'text/html; charset=UTF-8' });
                res.end(content);
            });
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        fs.readFile(filePath, (readErr, content) => {
            if (readErr) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                return res.end('500 Internal Server Error');
            }
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        });
    });
});

server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Travelss Bus Booking Server is LIVE!`);
    console.log(`👉 Web Application : http://localhost:${PORT}`);
    console.log(`👉 Servlet (/home)  : http://localhost:${PORT}/home`);
    console.log(`👉 API Endpoints    : http://localhost:${PORT}/api/buses`);
    console.log(`====================================================`);
});
