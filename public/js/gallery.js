import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { supabaseConfig } from "./config-local.js";

// Initialize Supabase client
const supabase = createClient(supabaseConfig.url, supabaseConfig.anonKey);

// Lazy loading observer
const observer = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src; // Assign the actual image URL
        img.onload = () => img.classList.add("loaded");
        observer.unobserve(img);
      }
    });
  },
  { threshold: 0.1 },
);

// Initialize and display images
async function displayImages() {
  const galleryDiv = document.getElementById("gallery");

  try {
    // List all files in the wedding-photos bucket
    const { data: files, error } = await supabase.storage
      .from("wedding-photos")
      .list("", {
        limit: 1000,
        offset: 0,
        sortBy: { column: "created_at", order: "desc" },
      });

    if (error) {
      console.error("Error listing files:", error);
      return;
    }

    // Display images
    files.forEach(async (file, index) => {
      // Skip folders
      if (file.id === null) return;

      try {
        const img = document.createElement("img");

        // Get public URL for the image
        const { data: urlData } = supabase.storage
          .from("wedding-photos")
          .getPublicUrl(file.name);

        if (index < 20) {
          // Load only the first 20 images immediately
          img.src = urlData.publicUrl;
          img.alt = file.name;
        } else {
          // Lazy load the remaining images
          img.dataset.src = urlData.publicUrl;
          img.alt = file.name;
          img.classList.add("lazy");
          observer.observe(img);
        }

        // Add click event listener for modal
        img.onclick = function () {
          openModal(img.src || img.dataset.src, file.name);
        };

        galleryDiv.appendChild(img);
      } catch (error) {
        console.error("Error fetching image URL:", error);
      }
    });
  } catch (error) {
    console.error("Error listing files:", error);
  }
}

// Function to open modal with image
function openModal(src, alt) {
  const modal = document.getElementById("myModal");
  const modalImg = document.getElementById("img01");
  const captionText = document.getElementById("caption");
  modal.style.display = "block";
  modalImg.src = src;
  captionText.innerHTML = alt;
}

// Get the <span> element that closes the modal
const span = document.getElementsByClassName("close")[0];

// When the user clicks on <span> (x), close the modal
span.onclick = function () {
  const modal = document.getElementById("myModal");
  modal.style.display = "none";
};

// Display images when page loads
displayImages();
