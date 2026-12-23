const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { IDOL_IDS, MAX_IDOLS } = require("../utils/idols");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email",
      ],
    },
    username: {
      type: String,
      required: [true, "Please provide a username"],
      unique: true,
      trim: true,
      minlength: 3,
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: 6,
      select: false,
    },
    phoneNumber: {
      type: String,
      match: [/^(\d{10}|\+\d{7,15})$/, "Please provide a valid phone number"],
    },
    dob: {
      type: Date,
      required: [true, "Please provide date of birth"],
    },
    morningNote: {
      type: String,
      trim: true,
      maxlength: 280,
      default: "",
    },
    morningNoteOn: {
      type: String,
      default: "",
    },
    eveningNote: {
      type: String,
      trim: true,
      maxlength: 280,
      default: "",
    },
    eveningNoteOn: {
      type: String,
      default: "",
    },
    lastWeeklyReviewOn: {
      type: String,
      default: "",
    },
    intent: {
      type: String,
      enum: ["exam", "business", "sport", "home", "money"],
    },
    idols: {
      type: [{ type: String, enum: IDOL_IDS }],
      default: [],
      validate: {
        validator: (value) => !value || value.length <= MAX_IDOLS,
        message: "Pick at most 3 idols",
      },
    },
    dreamBio: {
      type: String,
      trim: true,
      maxlength: 180,
      default: "",
    },
    dreamBioKey: {
      type: String,
      default: "",
    },
    resetPasswordOtp: String,
    resetPasswordOtpExpire: Date,
    resetPasswordTokenHash: String,
    resetPasswordTokenExpire: Date,
    refreshTokenHash: {
      type: String,
      select: false,
    },
  },
  { timestamps: true },
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
