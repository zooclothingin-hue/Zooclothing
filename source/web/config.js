// Firebase public web configuration shared by the storefront and the staff workspace.
// Never put service-account keys, Cloudinary secrets or mail credentials here.
window.ZOO_CONFIG = {
  firebase: {
    apiKey: "AIzaSyBykt6PE6Drj-6uivURdDczikMFbztHPuY",
    authDomain: "zoo-clothing.firebaseapp.com",
    databaseURL: "https://zoo-clothing-default-rtdb.firebaseio.com",
    projectId: "zoo-clothing",
    storageBucket: "zoo-clothing.firebasestorage.app",
    messagingSenderId: "638508132675",
    appId: "1:638508132675:web:8137af3df2cbe81b3ea7f6",
    measurementId: "G-J61MMMRGQG"
  },
  functionsRegion: "asia-south1",
  // GitHub Pages serves static files only; use the admin-only Firebase
  // signing functions there. The Worker host provides /api/photos itself.
  cloudinary: { cloudName: "g69hlfos", uploadPath: location.hostname === "zooclothingin-hue.github.io" ? null : "/api/photos" }
};
