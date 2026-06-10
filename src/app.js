const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth",authRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/menu", require("./routes/menuRoute"));
app.use("/api/cart", require("./routes/cartRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/admin", require("./routes/AdminRoutes"));
app.use("/api/delivery", require("./routes/deliveryRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));

app.get('/', (req, res) => {
    res.status(200).json({ success: true, message: 'Welcome to the Swiggy API' });
});

/* `module.exports = app;` is used in Node.js to export the `app` object created using Express. By
exporting the `app` object, it allows other files or modules to import and use this Express
application. This is commonly used when creating APIs or web servers in Node.js to make the Express
application available for use in other parts of the codebase. */
module.exports = app;