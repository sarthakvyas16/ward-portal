const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log("Cloudinary cloud name:", process.env.CLOUDINARY_CLOUD_NAME);
console.log("Cloudinary API key loaded:", !!process.env.CLOUDINARY_API_KEY);
console.log("Cloudinary secret loaded:", !!process.env.CLOUDINARY_API_SECRET);

module.exports = cloudinary;