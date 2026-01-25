import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseConfig = {
  url: "https://xvmfcfdetcmqxmwbfjgg.supabase.co",
  anonKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh2bWZjZmRldGNtcXhtd2JmamdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMDI2NTYsImV4cCI6MjA4NDY3ODY1Nn0.JAVkgSxSulXKQzsjeA0YaslU_yUh7c9b1LtMZxYP0AM",
};
// Initialize Supabase client
const supabase = createClient(supabaseConfig.url, supabaseConfig.anonKey);
const uploadPassword = "f4toul3s";

// Greek to English transliteration map
const greekToEnglish = {
  α: "a",
  ά: "a",
  Α: "A",
  Ά: "A",
  β: "v",
  Β: "V",
  γ: "g",
  Γ: "G",
  δ: "d",
  Δ: "D",
  ε: "e",
  έ: "e",
  Ε: "E",
  Έ: "E",
  ζ: "z",
  Ζ: "Z",
  η: "i",
  ή: "i",
  Η: "I",
  Ή: "I",
  θ: "th",
  Θ: "Th",
  ι: "i",
  ί: "i",
  ϊ: "i",
  ΐ: "i",
  Ι: "I",
  Ί: "I",
  Ϊ: "I",
  κ: "k",
  Κ: "K",
  λ: "l",
  Λ: "L",
  μ: "m",
  Μ: "M",
  ν: "n",
  Ν: "N",
  ξ: "x",
  Ξ: "X",
  ο: "o",
  ό: "o",
  Ο: "O",
  Ό: "O",
  π: "p",
  Π: "P",
  ρ: "r",
  Ρ: "R",
  σ: "s",
  ς: "s",
  Σ: "S",
  τ: "t",
  Τ: "T",
  υ: "y",
  ύ: "y",
  ϋ: "y",
  ΰ: "y",
  Υ: "Y",
  Ύ: "Y",
  Ϋ: "Y",
  φ: "f",
  Φ: "F",
  χ: "ch",
  Χ: "Ch",
  ψ: "ps",
  Ψ: "Ps",
  ω: "o",
  ώ: "o",
  Ω: "O",
  Ώ: "O",
};

// Transliterate Greek to English
function transliterate(text) {
  return text
    .split("")
    .map((char) => greekToEnglish[char] || char)
    .join("");
}

// Clean and format name for filename
function formatName(name) {
  // Transliterate Greek to English
  let cleaned = transliterate(name);

  // Remove special characters, keep only letters and spaces
  cleaned = cleaned.replace(/[^a-zA-Z\s]/g, "");

  // Convert to lowercase, replace spaces with underscores
  cleaned = cleaned.toLowerCase().trim().replace(/\s+/g, "_");

  return cleaned;
}

// Detect if user is on mobile
function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  );
}

// Get current date/time for filename
function getTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  return `${year}${month}${day}_${hours}${minutes}${seconds}`;
}

document.addEventListener("DOMContentLoaded", () => {
  setupUploadForm();
  setupNameInput();
});

// Auto-transliterate name input in real-time
function setupNameInput() {
  const nameInput = document.getElementById("name");

  nameInput.addEventListener("input", function (e) {
    const cursorPosition = this.selectionStart;
    const originalValue = this.value;
    const transliterated = transliterate(originalValue);

    if (originalValue !== transliterated) {
      this.value = transliterated;
      // Restore cursor position
      this.setSelectionRange(cursorPosition, cursorPosition);
    }
  });
}

function setupUploadForm() {
  const form = document.getElementById("uploadForm");

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const password = document.getElementById("password").value;
    const nameInput = document.getElementById("name").value;
    const fileInput = document.getElementById("photo");
    const files = fileInput.files;

    if (password !== uploadPassword) {
      alert("Incorrect password.");
      return;
    }

    if (!nameInput || nameInput.trim() === "") {
      alert("Please enter your name.");
      return;
    }

    if (files.length === 0) {
      alert("Please select at least one file to upload.");
      return;
    }

    // Format the name
    const formattedName = formatName(nameInput);

    if (formattedName === "") {
      alert("Please enter a valid name (letters only).");
      return;
    }

    // Show upload UI
    const button = this.querySelector('button[type="submit"]');
    const originalText = button.textContent;
    button.disabled = true;

    // Create progress container
    const progressContainer = document.createElement("div");
    progressContainer.className = "upload-progress";
    progressContainer.innerHTML = `
      <div class="progress-text">Uploading 0/${files.length} photos...</div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: 0%"></div>
      </div>
    `;
    form.appendChild(progressContainer);

    try {
      const timestamp = getTimestamp();
      let successCount = 0;

      for (let i = 0; i < files.length; i++) {
        let file = files[i];

        // Update progress
        const progressText = progressContainer.querySelector(".progress-text");
        const progressFill = progressContainer.querySelector(".progress-fill");
        progressText.textContent = `Uploading ${i + 1}/${files.length} photos...`;
        progressFill.style.width = `${((i + 1) / files.length) * 100}%`;

        // Determine compression based on device
        const mobile = isMobile();
        const maxSize = mobile ? 800 : 1024; // More aggressive on mobile
        const quality = mobile ? 0.7 : 0.8; // Lower quality on mobile

        // Resize if needed
        if (file.size > 1 * 1024 * 1024 || mobile) {
          console.log(`Processing image ${i + 1} (Mobile: ${mobile})`);
          try {
            file = await resizeImage(file, maxSize, quality);
          } catch (error) {
            console.error("Error resizing image:", error);
            alert(`Error processing image ${i + 1}. Skipping...`);
            continue;
          }
        }

        // Generate filename: name_YYYYMMDD_HHMMSS_001.webp
        const sequence = String(i + 1).padStart(3, "0");
        const fileName = `${formattedName}_${timestamp}_${sequence}.webp`;

        // Upload to Supabase
        try {
          await uploadFileToSupabase(file, fileName);
          successCount++;
        } catch (error) {
          console.error(`Error uploading ${fileName}:`, error);
          alert(`Failed to upload image ${i + 1}. Check console for details.`);
        }
      }

      // Show success message
      if (successCount === files.length) {
        alert(`All ${successCount} photos uploaded successfully!`);
      } else {
        alert(`Uploaded ${successCount} of ${files.length} photos.`);
      }

      form.reset();
    } catch (error) {
      console.error("Error uploading files:", error);
      alert("Error uploading files. Check console for details.");
    } finally {
      button.textContent = originalText;
      button.disabled = false;

      // Remove progress container
      if (progressContainer.parentNode) {
        progressContainer.parentNode.removeChild(progressContainer);
      }
    }
  });
}

async function uploadFileToSupabase(file, fileName) {
  console.log("Uploading file:", fileName);

  const { data, error } = await supabase.storage
    .from("wedding-photos")
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    console.error("Error uploading file:", error);
    throw error;
  }

  console.log("File uploaded successfully:", fileName);
  return data;
}

async function resizeImage(file, maxSize = 1024, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function (event) {
      const img = new Image();
      img.onload = function () {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > maxSize) {
            height *= maxSize / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width *= maxSize / height;
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Draw image (this strips EXIF data automatically)
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to WebP
        canvas.toBlob(
          function (blob) {
            if (blob) {
              resolve(
                new File([blob], file.name.replace(/\.\w+$/, ".webp"), {
                  type: "image/webp",
                }),
              );
            } else {
              reject("Failed to convert canvas to blob.");
            }
          },
          "image/webp",
          quality,
        );
      };
      img.onerror = () => reject("Failed to load image");
      img.src = event.target.result;
    };
    reader.onerror = () => reject("Failed to read file");
    reader.readAsDataURL(file);
  });
}
