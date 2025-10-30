// ======================= IMPORTS & SETUP =======================
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const nodemailer = require("nodemailer");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const cron = require("node-cron");
const jwt = require("jsonwebtoken");

// Import Models
const User = require("./models/User");
const Plan = require("./models/Plan");
const Revenue = require("./models/Revenue");
const AuthorizedUser = require("./models/AuthorizedUser");

const app = express();
const PORT = process.env.PORT || 5000;

// ======================= MIDDLEWARE =======================
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// ======================= DATABASE =======================
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/mernDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ======================= CONFIG =======================
const otpStore = {}; // in-memory OTP store

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const maskEmail = (email) => {
  if (!email) return "";
  const [namePart, domainPart] = email.split("@");
  if (!namePart || namePart.length < 3) return "****@" + domainPart;
  return namePart.substring(0, 2) + "****" + namePart.substring(namePart.length - 1) + "@" + domainPart;
};

const generateToken = (payload, expiresIn = "1h") => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not defined");
  return jwt.sign(payload, secret, { expiresIn });
};

// ======================= ADMIN LOGIN =======================
const ADMIN_USER = { username: "admin", password: "admin" };

app.post("/admin-login", (req, res) => {
  const { username, password } = req.body;
  if (username !== ADMIN_USER.username || password !== ADMIN_USER.password)
    return res.status(401).json({ message: "Invalid credentials" });

  const token = generateToken({ role: "admin", username }, "2h");
  res.json({ message: "Admin login successful", token });
});
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const generatePhoneNumber = async () => {
  let phone;
  let exists = true;
  while (exists) {
    phone = "9" + Math.floor(100000000 + Math.random() * 900000000).toString();
    exists = await User.findOne({ phoneNumber: phone });
  }
  return phone;
};
// ======================= AUTH ROUTES =======================
app.post("/signup", async (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ message: "Email is required" });

  try {
    // Check if already registered
    const existingUser = await User.findOne({ email: email.trim() });

    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    // Generate OTP
    const otp = generateOtp();
    const expiresAt = Date.now() + 2 * 60 * 1000; // 2 min
    otpStore[email] = { otp, expiresAt };

    // Send email
    await transporter.sendMail({
      from: `"Skywave Telecom" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your OTP Code",
      text: `Your OTP code is ${otp}. It expires in 2 minutes.`,
    });

    res.json({ message: "OTP sent successfully!" });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


app.post("/auth/send-otp", async (req, res) => {
  const { phone } = req.body;
  if (!phone || phone.length !== 10) return res.status(400).json({ message: "Valid phone required" });

  try {
    const user = await User.findOne({ phoneNumber: phone.trim() });
    if (!user) return res.status(404).json({ message: "Phone not registered" });

    const email = user.email;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 2 * 60 * 1000;
    otpStore[email] = { otp, expiresAt, phone: user.phoneNumber };

    await transporter.sendMail({
      from: `"Skywave Telecom" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "OTP for login",
      html: `<h1>${otp}</h1><p>Expires in 2 minutes</p>`,
    });

    res.json({ message: `OTP sent to ${maskEmail(email)}`, email, phone: user.phoneNumber });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
app.post("/auth/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp)
    return res.status(400).json({ message: "Missing email or OTP" });

  const record = otpStore[email];
  if (!record) return res.status(400).json({ message: "OTP not found" });

  if (Date.now() > record.expiresAt) {
    delete otpStore[email];
    return res.status(400).json({ message: "OTP expired" });
  }

  if (otp !== record.otp)
    return res.status(400).json({ message: "Invalid OTP" });

  delete otpStore[email]; // clear OTP

  // check if user already exists (login)
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const token = generateToken({ userId: existingUser._id, email });
    return res.json({
      message: "Login successful",
      token,
      user: existingUser,
    });
  }

  // new user flow
  return res.json({
    nextStep: "create_user",
    message: "OTP verified, please create user.",
  });
});
app.post("/auth/create-user", async (req, res) => {
  const { email, name } = req.body;
  if (!email || !name)
    return res.status(400).json({ message: "Missing required fields" });

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const phoneNumber = await generatePhoneNumber();

    const user = new User({
      name,
      email,
      phoneNumber,
    });

    await user.save();

    const token = generateToken({ userId: user._id, email: user.email }, "1h");

    res.status(201).json({
      message: "User created successfully",
      token,
      user,
    });
  } catch (err) {
    console.error("Create user error:", err);
    res
      .status(500)
      .json({ message: "Server error", error: err.message || err.toString() });
  }
});


// ================== PLAN ROUTES =======================
app.get("/plans/:type", async (req, res) => {
  try {
    const plans = await Plan.find({ planType: req.params.type });
    res.json(plans);
  } catch {
    res.status(500).json({ error: "Failed to fetch plans" });
  }
});

app.post("/plans", async (req, res) => {
  const { planName,planType, price, dataLimit, callLimit, smsLimit,validity } = req.body;
  try {
    const newPlan = new Plan({ planName,planType, price, dataLimit, smsLimit, callLimit, validity });
    await newPlan.save();
    res.status(201).json(newPlan);
  } catch {
    res.status(500).json({ error: "Failed to create plan" });
  }
});

app.put("/plans/:id", async (req, res) => {
  const { id } = req.params;
  const { price, dataLimit, callLimit, validity } = req.body;
  try {
    const updatedPlan = await Plan.findByIdAndUpdate(id, { price, dataLimit, callLimit, validity }, { new: true });
    res.json(updatedPlan);
  } catch {
    res.status(500).json({ error: "Failed to update plan" });
  }
});

app.delete("/plans/:id", async (req, res) => {
  try {
    await Plan.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Plan deleted successfully" });
  } catch {
    res.status(500).json({ error: "Failed to delete plan" });
  }
});


app.get("/user/:phone", async (req, res) => {
  try {
    const phoneNumber = req.params.phone;

    // Find user by phoneNumber
    const user = await User.findOne({ phoneNumber }).populate("plan");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      name: user.name,
      phoneNumber: user.phoneNumber,
      email: user.email,
      plan: user.plan,
      plan_type: user.plan_type,
      start_date: user.start_date,
      end_date: user.end_date,
      plan_expired_on: user.plan_expired_on,
      last_known_type: user.last_known_type
    });
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/recent-invoices", async (req, res) => {
    try {
        const currentMonth = new Date().toISOString().slice(0, 7);
        const now = new Date();

        // A. Fetch Total Revenue for the current month
        const revenueDoc = await Revenue.findOne({ month: currentMonth });
        const totalRevenue = revenueDoc ? revenueDoc.totalRevenue : 0;

        // 1. Determine Max Postpaid Price for Outstanding Calculation (Placeholder for Expired)
        const postpaidPlans = await Plan.find({ planType: 'postpaid' });
        const maxPostpaidPrice = postpaidPlans.reduce((max, plan) => 
            plan.price > max ? plan.price : max, 0
        );

        // B. Calculate Total Outstanding (Combines Active & Expired Postpaid)
        let totalOutstanding = 0;

        // B1. Outstanding from *Expired* Postpaid Users
        const expiredPostpaidUsers = await User.find({
            plan: null, 
            plan_expired_on: { $ne: null }, 
            last_known_type: "postpaid" 
        });
        
        // Count of expired postpaid users * max postpaid price
        totalOutstanding += expiredPostpaidUsers.length * maxPostpaidPrice; 

        // B2. Outstanding from *Active* Postpaid Users
        // Find all currently active postpaid users and populate their plan to get the price
        const activePostpaidUsers = await User.find({
            plan_type: 'postpaid', 
            plan: { $ne: null },
            end_date: { $gt: now }
        }).populate('plan');

        // Sum the prices of their current active plans
        activePostpaidUsers.forEach(user => {
            if (user.plan && user.plan.price) {
                totalOutstanding += user.plan.price;
            }
        });


        // C. Fetch Recent Users (sorted by updatedAt, newest first, limit 10)
        const recentUsers = await User.find({ phoneNumber: { $ne: null } }) 
            .sort({ updatedAt: -1 }) 
            .limit(10) 
            .populate("plan");

        // D. Format data for the React component (mapping User data to the expected table structure)
        const formattedData = recentUsers.map(user => {
            let status, amount;
            
            const hasActivePlan = user.plan && user.end_date && new Date(user.end_date) > now;

            if (hasActivePlan) {
                if (user.plan_type === 'postpaid') {
                    // Active postpaid plan: amount is outstanding (not paid yet)
                    status = `Outstanding (Active)`; 
                    amount = user.plan.price;
                } else {
                    // Active prepaid plan: amount is paid, but show for context
                    status = `Active (Prepaid)`; 
                    amount = user.plan.price;
                }
            } else if (user.plan_expired_on) {
                if (user.last_known_type === 'postpaid') {
                    // Expired postpaid plan: outstanding bill is past due
                    status = `PAST DUE (${user.last_known_type})`;
                    amount = maxPostpaidPrice; // Use max price as placeholder for past due bill
                } else {
                    // Expired Prepaid/Unknown user
                    status = `Expired (${user.last_known_type})`;
                    amount = 0;
                }
            } else {
                status = 'No Plan';
                amount = 0;
            }

            return {
                // Map user details to the expected table columns
                invoiceId: user.phoneNumber || 'N/A', 
                customer: user.email || 'N/A', 
                date: user.updatedAt ? user.updatedAt.toLocaleDateString('en-IN') : 'N/A', 
                amount: amount.toFixed(2),
                status: status,
            };
        });

        res.json({ 
            success: true, 
            invoices: formattedData, 
            totalRevenue: totalRevenue.toFixed(2), 
            totalOutstanding: totalOutstanding.toFixed(2)
        });

    } catch (error) {
        console.error("API Error fetching admin dashboard data:", error);
        res.status(500).json({ success: false, message: "Server error fetching dashboard data" });
    }
});


// ======================= PAYMENT ROUTES =======================
app.post("/payment/create-order", async (req, res) => {
    const { planId } = req.body;
    if (!planId) return res.status(400).json({ message: "planId required" });

    const plan = await Plan.findById(planId);
    if (!plan) return res.status(404).json({ message: "Plan not found" });

    try {
        const amountInPaise = Math.round(plan.price * 100);
        const order = await razorpay.orders.create({
            amount: amountInPaise,
            currency: "INR",
            receipt: `order_rcptid_${planId}`,
        });
        res.json({ success: true, order });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Order creation failed" });
    }
});


// ✅ Update user plan after successful payment or switch
app.put("/api/user/update-plan", async (req, res) => {
    try {
        const { phone, planId, planType } = req.body;

        if (!phone || !planId || !planType) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const user = await User.findOne({ phoneNumber: phone });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const plan = await Plan.findById(planId);
        if (!plan) {
            return res.status(404).json({ message: "Plan not found" });
        }

        const now = new Date();
        const validityDays = plan.validity || 30;

        // ------------------ DATA ALLOWANCE SETUP BEGINS ------------------
        // Allowance is set to the base plan limit, removing data carryover logic.
        let new_data_allowance = plan.dataLimit;

        // Reset the data_remaining_gb counter as unused data is now cleared on switch
        user.data_remaining_gb = 0; 

        // Check if the user already has an active plan
        if (user.plan && user.end_date && user.end_date > now) {
            
            // Treat all plan selections as an IMMEDIATE SWITCH: 
            // Cancels the unused validity of the old plan.
            user.last_known_type = user.plan_type;
            user.plan_type = planType;
            user.plan = plan._id;
            user.start_date = now;
            // The new end date is NOW + New Plan's Validity (no stacking of old validity)
            user.end_date = new Date(now.getTime() + validityDays * 24 * 60 * 60 * 1000); 
            user.plan_expired_on = null;

        } else {
            // No active plan or plan expired → New subscription
            user.plan = plan._id;
            user.plan_type = planType;
            user.start_date = now;
            user.end_date = new Date(now.getTime() + validityDays * 24 * 60 * 60 * 1000);
            user.plan_expired_on = null;
            user.last_known_type = planType;
        }

        // Update the user's current data allowance for the new cycle (Base limit only)
        user.active_data_allowance_gb = new_data_allowance;
        // ------------------ DATA ALLOWANCE SETUP ENDS ------------------

        await user.save();

        res.status(200).json({
            message: "Plan updated successfully. Data carryover removed.",
            planType: user.plan_type,
            start: user.start_date,
            end: user.end_date,
            dataAllowance: user.active_data_allowance_gb, 
        });
    } catch (error) {
        console.error("Error updating plan:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});


app.put("/api/user/renew-postpaid", async (req, res) => {
    // This endpoint handles the renewal of a postpaid plan.
    try {
        const { phone, planId } = req.body;
        const user = await User.findOne({ phoneNumber: phone });
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const plan = await Plan.findById(planId);
        if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });

        const now = new Date();
        const validityDays = plan.validity || 30;

        // Set data allowance to base plan data and clear carryover counter
        user.active_data_allowance_gb = plan.dataLimit;
        user.data_remaining_gb = 0; 

        user.end_date = new Date(now.getTime() + validityDays * 86400000);
        user.plan_expired_on = null;

        await user.save();
        res.json({ success: true, message: "Postpaid plan renewed successfully" });
    } catch (error) {
        console.error("Renew postpaid error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});
app.post("/api/payment/verify", async (req, res) => {
  const { response, planId, phone, name } = req.body; // ✅ include name in request
  
  // Import crypto at top of file: const crypto = require("crypto");

  // 1. Verify Razorpay Signature
  const generated_signature = crypto
    .createHmac("sha256", razorpay.key_secret)
    .update(response.razorpay_order_id + "|" + response.razorpay_payment_id)
    .digest("hex");

  if (generated_signature !== response.razorpay_signature) {
    return res.status(400).json({ success: false, message: "Payment verification failed" });
  }

  try {
    // 2. Validate Data
    let user = await User.findOne({ phoneNumber: phone.trim() });
    const plan = await Plan.findById(planId);

    if (!plan) {
      return res.status(404).json({ success: false, message: "Plan not found" });
    }

    // ✅ If user doesn’t exist, create with required fields
    if (!user) {
      if (!name) {
        return res.status(400).json({ success: false, message: "User name required for new user" });
      }

      user = new User({
        name,
        phoneNumber: phone.trim(),
        email: `${phone.trim()}@placeholder.com`, // fallback email if not provided
        plan: null,
        plan_type: null,
      });

      await user.save();
    }

    // 3. Compute Plan Dates
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + (plan.validity || 30));

    // 4. Update User Subscription Info
    user.start_date = startDate;
    user.end_date = endDate;
    user.plan_type = plan.planType;
    user.plan = plan._id;
    user.active_data_allowance_gb = plan.dataLimit;
    user.data_remaining_gb = 0;

    await user.save(); // ✅ valid now, since name exists

    // 5. Update Revenue
    const month = startDate.toISOString().slice(0, 7);
    await Revenue.findOneAndUpdate(
      { month },
      { $inc: { totalRevenue: plan.price } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // 6. Success
    res.json({ success: true, message: "Payment successful and plan activated" });
  } catch (err) {
    console.error("Payment Verification Error:", err);
    res.status(500).json({ success: false, message: "Server error during subscription update" });
  }
});



/* * 1️⃣ Invoice Reminder Job – runs daily at midnight (00:00)
 * Sends email reminders to users whose plans are expiring in 10, 5, 2, or 1 days.
 */
cron.schedule("0 0 * * *", async () => {
    console.log("Running daily invoice reminders...");
    
    // Set 'today' to the beginning of the day (midnight) for clean date comparison
    const today = new Date();
    today.setHours(0, 0, 0, 0); 

    try {
        // Fetch users whose end_date is not null and populate the plan details
        const users = await User.find({ end_date: { $ne: null } }).populate("plan");

        for (const user of users) {
            // Skip users without a plan linked (shouldn't happen with the end_date check, but safe)
            if (!user.plan) continue; 
            
            const endDate = new Date(user.end_date);
            // Calculate days left, rounding up to ensure a fractional day counts as a full day left
            const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            
            // Only send emails on 10, 5, 2, or 1 days left
            if (![10, 5, 2, 1].includes(daysLeft)) continue;

            let statusMessage = "";
            let actionMessage = "";

            // Determine the message based on the plan type
            if (user.plan_type === "postpaid") {
                statusMessage = `<p>Your <strong>postpaid</strong> plan is due and expires in <strong>${daysLeft} days</strong>.</p>`;
                actionMessage = "<p>Please pay your outstanding bill to avoid service interruption.</p>";
            } else if (user.plan_type === "prepaid") {
                statusMessage = `<p>Your <strong>prepaid</strong> plan will expire in <strong>${daysLeft} days</strong>.</p>`;
                actionMessage = "<p>Please recharge your account now to ensure continuous services.</p>";
            } else {
                // Should not happen if end_date is present, but acts as a safety break
                continue; 
            }

            // Construct email details using populated plan data
            const planDetailsHtml = `<p><strong>Plan Details:</strong> 
                Name: ${user.plan.planName || 'N/A'} | 
                Price: ₹${user.plan.price || 'N/A'} | 
                Data: ${user.plan.dataLimit || 0}GB | 
                Calls: ${user.plan.callLimit || 0} mins | 
                SMS: ${user.plan.smsLimit || 0} | 
                Validity: ${user.plan.validity || 0} days</p>`;

            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email, // Assuming user.email is populated
                subject: `Plan Expiry Alert: Only ${daysLeft} days remaining`,
                html: `
                    <h2>Plan Expiry Reminder</h2>
                    <p>Hi ${user.phoneNumber},</p>
                    ${statusMessage}
                    ${planDetailsHtml}
                    ${actionMessage}
                    <p>Thank you for being a customer!</p>
                `,
            });
        }
        console.log("Daily invoice reminders completed successfully.");
    } catch (err) {
        console.error("Error sending invoice reminders:", err);
    }
});
// ======================= START SERVER =======================
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
// ======================= JOB SCHEDULING =======================

// 2️⃣ User Cleanup Job – runs daily at midnight
cron.schedule("0 0 * * *", async () => {
  console.log("Running daily user cleanup...");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  try {
    // Nullify expired users
    const expiredUsers = await User.find({ end_date: { $lte: today } });
    for (const user of expiredUsers) {
      user.plan_expired_on = user.end_date;
      user.last_known_type = user.plan_type;
      user.plan = null;
      user.plan_type = null;
      user.start_date = null;
      user.end_date = null;
      await user.save();
    }

    // Delete users who haven’t renewed
    const tenDaysAgo = new Date(today);
    tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
    const oneDayAgo = new Date(today);
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    await User.deleteMany({ plan: null, plan_type: null, plan_expired_on: { $lte: tenDaysAgo }, last_known_type: "prepaid" });
    await User.deleteMany({ plan: null, plan_type: null, plan_expired_on: { $lte: oneDayAgo }, last_known_type: "postpaid" });
  } catch (err) {
    console.error("Error during user cleanup:", err);
  }
});
