import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const supabaseConfig = {
  url: "https://xvmfcfdetcmqxmwbfjgg.supabase.co",
  anonKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh2bWZjZmRldGNtcXhtd2JmamdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMDI2NTYsImV4cCI6MjA4NDY3ODY1Nn0.JAVkgSxSulXKQzsjeA0YaslU_yUh7c9b1LtMZxYP0AM",
};
// Initialize Supabase client
const supabase = createClient(supabaseConfig.url, supabaseConfig.anonKey);

// State for modal navigation
let currentImages = [];
let currentIndex = 0;

// Lazy loading observer (only after first 10 images)
const observer = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        const fullUrl = img.dataset.src;

        // Load full image
        img.src = fullUrl;
        img.onload = () => {
          img.classList.add("loaded");
          img.classList.remove("blur-placeholder");
        };
        observer.unobserve(img);
      }
    });
  },
  { threshold: 0.1 },
);

// Show loading spinner
function showLoading() {
  const galleryDiv = document.getElementById("gallery");
  galleryDiv.innerHTML = `
    <div class="loading-spinner">
      <div class="spinner"></div>
      <p>Loading photos...</p>
    </div>
  `;
}

// Display images from Supabase
async function displayImages() {
  const galleryDiv = document.getElementById("gallery");
  showLoading();

  try {
    // List all files
    const { data: files, error } = await supabase.storage
      .from("wedding-photos")
      .list("", {
        limit: 1000,
        offset: 0,
        sortBy: { column: "created_at", order: "desc" },
      });

    if (error) {
      console.error("Error listing files:", error);
      galleryDiv.innerHTML = `<p class="error-message">Error loading gallery: ${error.message}</p>`;
      return;
    }

    // Filter image files (skip placeholders and hidden files)
    const imageFiles = files.filter((file) => {
      if (!file.name || file.id === null) return false;
      if (file.name === ".emptyFolderPlaceholder") return false;
      if (file.name.startsWith(".")) return false;

      const name = file.name.toLowerCase();
      return (
        name.endsWith(".jpg") ||
        name.endsWith(".jpeg") ||
        name.endsWith(".png") ||
        name.endsWith(".webp") ||
        name.endsWith(".gif")
      );
    });

    if (imageFiles.length === 0) {
      galleryDiv.innerHTML =
        '<p class="empty-message">No photos yet. Be the first to upload!</p>';
      return;
    }

    // Clear loading spinner
    galleryDiv.innerHTML = "";

    // Store images for modal navigation
    currentImages = imageFiles.map((file) => {
      const { data: urlData } = supabase.storage
        .from("wedding-photos")
        .getPublicUrl(file.name);
      return urlData.publicUrl;
    });

    // Display images
    imageFiles.forEach((file, index) => {
      const container = document.createElement("div");
      container.className = "image-container";

      const img = document.createElement("img");

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("wedding-photos")
        .getPublicUrl(file.name);

      const imageUrl = urlData.publicUrl;

      // Create thumbnail URL (Supabase transform - if supported, else use same URL)
      // Note: Supabase Storage doesn't have built-in transforms yet, but we can add parameters
      const thumbnailUrl = imageUrl; // In future: add ?width=300&quality=70

      if (index < 10) {
        // Load first 10 images immediately
        img.src = imageUrl;
        img.className = "gallery-image";
      } else {
        // Lazy load the rest with blur placeholder
        img.className = "gallery-image blur-placeholder";
        img.dataset.src = imageUrl;

        // Set a tiny transparent pixel as placeholder
        img.src =
          "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 300'%3E%3Crect fill='%23333' width='300' height='300'/%3E%3C/svg%3E";

        observer.observe(img);
      }

      img.alt = "";
      img.loading = index < 10 ? "eager" : "lazy";

      img.onerror = function () {
        console.error("Failed to load image:", imageUrl);
        this.style.display = "none";
      };

      // Click to open modal
      img.onclick = function () {
        openModal(index);
      };

      container.appendChild(img);
      galleryDiv.appendChild(container);
    });
  } catch (error) {
    console.error("Error in displayImages:", error);
    galleryDiv.innerHTML = `<p class="error-message">Error loading gallery. Please refresh the page.</p>`;
  }
}

// Open modal with swipe support
function openModal(index) {
  currentIndex = index;
  const modal = document.getElementById("myModal");
  const modalImg = document.getElementById("img01");

  modal.style.display = "block";
  loadModalImage(currentIndex);

  // Update navigation buttons
  updateNavButtons();
}

// Load image in modal
function loadModalImage(index) {
  const modalImg = document.getElementById("img01");
  const captionText = document.getElementById("caption");

  modalImg.src = currentImages[index];
  captionText.innerHTML = `${index + 1} / ${currentImages.length}`;

  modalImg.onerror = function () {
    captionText.innerHTML = "Failed to load image";
  };
}

// Update navigation button visibility
function updateNavButtons() {
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  if (prevBtn) prevBtn.style.display = currentIndex > 0 ? "block" : "none";
  if (nextBtn)
    nextBtn.style.display =
      currentIndex < currentImages.length - 1 ? "block" : "none";
}

// Navigate to previous image
function previousImage() {
  if (currentIndex > 0) {
    currentIndex--;
    loadModalImage(currentIndex);
    updateNavButtons();
  }
}

// Navigate to next image
function nextImage() {
  if (currentIndex < currentImages.length - 1) {
    currentIndex++;
    loadModalImage(currentIndex);
    updateNavButtons();
  }
}

// Close modal
function closeModal() {
  document.getElementById("myModal").style.display = "none";
}

// Set up modal controls
function setupModalControls() {
  const modal = document.getElementById("myModal");
  const closeBtn = document.getElementsByClassName("close")[0];

  // Close button
  if (closeBtn) {
    closeBtn.onclick = closeModal;
  }

  // Click outside to close
  modal.onclick = function (event) {
    if (event.target === modal) {
      closeModal();
    }
  };

  // Keyboard navigation
  document.addEventListener("keydown", function (e) {
    if (modal.style.display === "block") {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") previousImage();
      if (e.key === "ArrowRight") nextImage();
    }
  });

  // Touch/swipe support for mobile
  let touchStartX = 0;
  let touchEndX = 0;

  const modalImg = document.getElementById("img01");

  modalImg.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true },
  );

  modalImg.addEventListener(
    "touchend",
    (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    },
    { passive: true },
  );

  function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        // Swiped left - next image
        nextImage();
      } else {
        // Swiped right - previous image
        previousImage();
      }
    }
  }

  // Navigation buttons
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  if (prevBtn) prevBtn.onclick = previousImage;
  if (nextBtn) nextBtn.onclick = nextImage;
}

// Initialize
setupModalControls();
displayImages();
