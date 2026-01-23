import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { supabaseConfig } from "./config-local.js";

// Initialize Supabase client
const supabase = createClient(supabaseConfig.url, supabaseConfig.anonKey);

document.addEventListener("DOMContentLoaded", () => {
  setupSubmitForm();
});

function setupSubmitForm() {
  const form = document.getElementById("submitForm");

  if (!form) {
    console.error("Form element with ID 'submitForm' not found.");
    return;
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault(); // Prevent the default form submission behavior

    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const toggle = document.getElementById("toggle").checked;

    // Debugging output
    console.log(
      "Form data - First Name:",
      firstName,
      "Last Name:",
      lastName,
      "Attending:",
      toggle,
    );

    try {
      // Ensure form fields are not empty
      if (!firstName || !lastName) {
        alert("Please fill out all required fields.");
        return;
      }

      // Show submitting message
      const button = this.querySelector('button[type="submit"]');
      const originalText = button.textContent;
      button.textContent = "Submitting...";
      button.disabled = true;

      // Insert data into Supabase
      const { data, error } = await supabase
        .from("rsvp_responses")
        .insert([
          {
            first_name: firstName,
            last_name: lastName,
            attending: toggle,
          },
        ])
        .select();

      if (error) {
        throw error;
      }

      console.log("RSVP submitted successfully:", data);
      alert("Form submitted successfully!");
      form.reset(); // Reset the form

      button.textContent = originalText;
      button.disabled = false;
    } catch (error) {
      console.error("Error saving data to Supabase:", error);
      alert("Error submitting form. Please try again.");

      const button = form.querySelector('button[type="submit"]');
      button.textContent = "Send";
      button.disabled = false;
    }
  });
}
