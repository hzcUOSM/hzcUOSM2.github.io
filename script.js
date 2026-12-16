// site labels and saved themes
const site_config = {
  paper_name: "AniPulse",
  edition_label: "Vol. I • Digital Broadsheet",
  theme_storage_key: "anipulseTheme",
  is_dark_mode: false
};

// fallback items if data.json not loaded
const fallback_items = [
  { id: "apothecary-s3", title: "The Apothecary Diaries (Season 3)", category: "Anime", day: "Friday", platform: "Crunchyroll" },
  { id: "steel-ball-run", title: "JoJo's Bizarre Adventure: Steel Ball Run", category: "News", day: "Friday", platform: "Netflix" },
  { id: "supercell-returns", title: "Supercell Returns: Yoru to Ao", category: "Music", day: "Saturday", platform: "Streaming" },
  { id: "lemon-1b", title: "Kenshi Yonezu 'Lemon' Hits 1B Views", category: "News", day: "Saturday", platform: "YouTube" }
];

// run setup functions when DOM is ready
document.addEventListener("DOMContentLoaded", function () {
  show_edition_header();
  setup_theme_toggle();
  setup_search_filter();
  setup_reader_form();
  load_remote_data();
});

// show current date
function show_edition_header() {
  const edition_date = document.getElementById("edition-date");
  if (!edition_date) {
    return;
  }

  // format date
  const today = new Date();
  const date_text = today.toLocaleDateString("en-MY", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  edition_date.textContent = `${site_config.edition_label} • ${date_text}`;
}

// dark and light mode label
function apply_theme(dark_mode) {
  const theme_toggle = document.getElementById("theme-toggle");
  site_config.is_dark_mode = dark_mode;

  if (dark_mode) {
    document.body.classList.add("night-edition");
    if (theme_toggle) {
      theme_toggle.textContent = "Light Edition";
    }
  } else {
    document.body.classList.remove("night-edition");
    if (theme_toggle) {
      theme_toggle.textContent = "Night Edition";
    }
  }
}

// load and save themes
function setup_theme_toggle() {
  const theme_toggle = document.getElementById("theme-toggle");

  // restore saved theme
  const saved_raw = localStorage.getItem(site_config.theme_storage_key);
  if (saved_raw) {
    try {
      const saved_prefs = JSON.parse(saved_raw);
      apply_theme(Boolean(saved_prefs.darkMode));
    } catch (err) {
      console.log("Could not parse theme setting:", err);
    }
  }

  if (!theme_toggle) {
    return;
  }

  theme_toggle.addEventListener("click", function () {
    const next_mode = !site_config.is_dark_mode;
    apply_theme(next_mode);
    localStorage.setItem(site_config.theme_storage_key, JSON.stringify({ darkMode: next_mode }));
  });
}

// dropdown and text search filter
function setup_search_filter() {
  const content_search = document.getElementById("content-search");
  const category_filter = document.getElementById("category-filter");
  const filterable_card = document.querySelectorAll(".filterable-card");
  const filter_status = document.getElementById("filter-status");

  if (filterable_card.length === 0) {
    return;
  }

  function run_filter() {
    const query = content_search ? content_search.value.trim().toLowerCase() : "";
    const chosen_category = category_filter ? category_filter.value.toLowerCase() : "all";
    let match_count = 0;

    // show filter results
    for (const card of filterable_card) {
      const card_text = card.textContent.toLowerCase();
      const card_category = (card.getAttribute("data-category") || "").toLowerCase();

      const matches_text = card_text.includes(query);
      const matches_cat = (chosen_category === "all") || card_category.includes(chosen_category);

      if (matches_text && matches_cat) {
        card.style.display = "";
        match_count = match_count + 1;
      } else {
        card.style.display = "none";
      }
    }

    // visible item count
    if (filter_status) {
      const noun = (match_count === 1) ? "item" : "items";
      filter_status.textContent = `Showing ${match_count} ${noun}.`;
    }
  }

  if (content_search) {
    content_search.addEventListener("input", run_filter);
  }
  if (category_filter) {
    category_filter.addEventListener("change", run_filter);
  }
}

// track message length and validate reader form
function setup_reader_form() {
  const reader_form = document.getElementById("reader-form");
  if (!reader_form) {
    return;
  }

  const reader_name = document.getElementById("reader-name");
  const reader_email = document.getElementById("reader-email");
  const reader_message = document.getElementById("reader-message");
  const char_count = document.getElementById("char-count");
  const form_feedback = document.getElementById("form-feedback");

  // live character count 
  if (reader_message && char_count) {
    reader_message.addEventListener("input", function () {
      const len = reader_message.value.length;
      char_count.textContent = `${len} characters`;
    });
  }

  reader_form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name_val = reader_name ? reader_name.value.trim() : "";
    const email_val = reader_email ? reader_email.value.trim() : "";
    const msg_val = reader_message ? reader_message.value.trim() : "";

    // check required fields
    if (name_val.length < 2) {
      if (form_feedback) {
        form_feedback.textContent = "Please enter your name (at least 2 characters).";
      }
      return;
    }

    if (!email_val.includes("@") || !email_val.includes(".")) {
      if (form_feedback) {
        form_feedback.textContent = "Please enter a valid email address.";
      }
      return;
    }

    if (msg_val.length < 10) {
      if (form_feedback) {
        form_feedback.textContent = "Please write at least 10 characters in your message.";
      }
      return;
    }

    // reset form after submission
    if (form_feedback) {
      form_feedback.textContent = `Thank you, ${name_val}. Your note has been recorded.`;
    }
    reader_form.reset();

    if (char_count) {
      char_count.textContent = "0 characters";
    }
  });
}

// fetch updates from data.json
function load_remote_data() {
  const wire_updates = document.getElementById("wire-updates");
  if (!wire_updates) {
    return;
  }

  fetch("data.json")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Could not load wire updates.");
      }
      return response.json();
    })
    .then(function (data) {
      wire_updates.textContent = "";
      const list = Array.isArray(data.updates) ? data.updates : fallback_items;

      // render each update item into the wire container
      for (const entry of list) {
        const p = document.createElement("p");
        p.textContent = `${entry.category}: ${entry.title}`;
        wire_updates.appendChild(p);
      }
    })
    .catch(function (error) {
      console.log("Fetch error:", error);
      wire_updates.textContent = "Wire feed unavailable offline; showing local edition highlights.";
    });
}