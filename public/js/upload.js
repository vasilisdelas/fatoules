import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { supabaseConfig, uploadPassword } from './config.js';

// Initialize Supabase client
const supabase = createClient(supabaseConfig.url, supabaseConfig.anonKey);

document.addEventListener("DOMContentLoaded", () => {
  setupUploadForm();
});

function setupUploadForm() {
  document
    .getElementById("uploadForm")
    .addEventListener("submit", async function (e) {
      e.preventDefault();

      const password = document.getElementById("password").value;
      const name = document.getElementById("name").value;
      const fileInput = document.getElementById("photo");
      const files = fileInput.files;

      if (password !== uploadPassword) {
        alert("Incorrect password.");
        return;
      }

      if (files.length === 0) {
        alert("Please select at least one file to upload.");
        return;
      }

      // Show uploading message
      const button = this.querySelector('button[type="submit"]');
      const originalText = button.textContent;
      button.textContent = 'Uploading...';
      button.disabled = true;

      try {
        // Array to hold promises of upload operations
        const uploadPromises = [];

        for (let i = 0; i < files.length; i++) {
          let file = files[i];
          
          // Resize if needed
          if (file.size > 1 * 1024 * 1024) {
            // 1 MB limit
            console.log("File size exceeds 1 MB. Resizing image.");
            try {
              file = await resizeImage(file);
            } catch (error) {
              console.error("Error resizing image:", error);
              alert("Error resizing image. Check console for details.");
              return;
            }
          }

          // Push upload promise to the array
          uploadPromises.push(uploadFileToSupabase(file, name));
        }

        // Wait for all uploads to complete
        await Promise.all(uploadPromises);
        alert("All files uploaded successfully.");
        document.getElementById("uploadForm").reset();
      } catch (error) {
        console.error("Error uploading files:", error);
        alert("Error uploading files. Check console for details.");
      } finally {
        button.textContent = originalText;
        button.disabled = false;
      }
    });
}

async function uploadFileToSupabase(file, name) {
  console.log("Uploading file:", file.name);
  
  const fileName = `${name}_${Date.now()}_${file.name}`;
  
  const { data, error } = await supabase.storage
    .from('wedding-photos')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error("Error uploading file:", error);
    throw error;
  }

  console.log("File uploaded successfully:", fileName);
  return data;
}

async function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function (event) {
      const img = new Image();
      img.onload = function () {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const maxSize = 1024; // Maximum dimension size (width or height)
        let width = img.width;
        let height = img.height;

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
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to WebP format
        canvas.toBlob(
          function (blob) {
            if (blob) {
              // Save as WebP with the same file name but different extension
              resolve(
                new File([blob], file.name.replace(/\.\w+$/, ".webp"), {
                  type: "image/webp",
                })
              );
            } else {
              reject("Failed to convert canvas to blob.");
            }
          },
          "image/webp",
          0.8 // Adjust quality for WebP images
        );
      };
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
