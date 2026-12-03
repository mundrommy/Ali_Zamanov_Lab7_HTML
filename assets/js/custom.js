document.addEventListener("DOMContentLoaded", () => {
  initContactForm();
  initCompetencyModule();
});

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const fields = {
    firstName: document.getElementById("firstName"),
    lastName: document.getElementById("lastName"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    address: document.getElementById("address"),
    rating1: document.getElementById("rating1"),
    rating2: document.getElementById("rating2"),
    rating3: document.getElementById("rating3"),
  };

  const submitBtn = document.getElementById("submitBtn");
  const clearBtn = document.getElementById("clearBtn");
  const outputContainer = document.getElementById("form-output");

  const touched = new Set();

  function validateName(value, label) {
    const trimmed = value.trim();
    if (!trimmed) return `${label} is required.`;
    if (!/^\p{L}+$/u.test(trimmed)) return `${label} must contain letters only.`;
    return "";
  }

  function validateEmail(value) {
    const trimmed = value.trim();
    if (!trimmed) return "Email address is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      return "Please enter a valid email address (e.g., john.smith@mail.to).";
    }
    return "";
  }

  function validatePhone(value) {
    const trimmed = value.trim();
    if (!trimmed) return "Phone number is required.";
    if (!/^\+370 6\d{2} \d{5}$/.test(trimmed)) {
      return "Phone number must match +370 6xx xxxxx.";
    }
    return "";
  }

  function validateAddress(value) {
    if (!value.trim()) return "Address is required.";
    return "";
  }

  function validateRating(value) {
    const trimmed = value.trim();
    if (!trimmed) return "Rating is required.";
    const num = Number(trimmed);
    if (!Number.isInteger(num) || num < 1 || num > 10) {
      return "Rating must be from 1 to 10.";
    }
    return "";
  }

  function getFieldError(fieldName) {
    const val = fields[fieldName].value;
    switch (fieldName) {
      case "firstName":
        return validateName(val, "First name");
      case "lastName":
        return validateName(val, "Last name");
      case "email":
        return validateEmail(val);
      case "phone":
        return validatePhone(val);
      case "address":
        return validateAddress(val);
      case "rating1":
      case "rating2":
      case "rating3":
        return validateRating(val);
      default:
        return "";
    }
  }

  function renderFieldValidation(fieldName) {
    const input = fields[fieldName];
    const errorEl = document.getElementById(`${fieldName}-error`);
    const errorMsg = getFieldError(fieldName);

    if (!touched.has(fieldName)) {
      errorEl.textContent = "";
      input.classList.remove("input-error", "input-valid");
      return errorMsg === "";
    }

    if (errorMsg) {
      errorEl.textContent = errorMsg;
      input.classList.add("input-error");
      input.classList.remove("input-valid");
      return false;
    } else {
      errorEl.textContent = "";
      input.classList.remove("input-error");
      input.classList.add("input-valid");
      return true;
    }
  }

  function updateSubmitButtonState() {
    const allValid = Object.keys(fields).every((name) => getFieldError(name) === "");
    submitBtn.disabled = !allValid;
  }

  function formatLithuanianPhone(rawValue) {
    let digits = rawValue.replace(/\D/g, "");

    if (digits.startsWith("86")) {
      digits = "370" + digits.slice(1);
    } else if (digits.startsWith("6")) {
      digits = "370" + digits;
    }

    digits = digits.slice(0, 11);

    if (digits.length === 0) return "";
    if (digits.length <= 3) return `+${digits}`;
    if (digits.length <= 6) return `+${digits.slice(0, 3)} ${digits.slice(3)}`;
    return `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 11)}`;
  }

  fields.phone.addEventListener("keydown", (e) => {
    if (e.key === "Backspace") {
      const val = fields.phone.value;
      if (val.endsWith(" ")) {
        e.preventDefault();
        fields.phone.value = val.slice(0, -2);
        touched.add("phone");
        renderFieldValidation("phone");
        updateSubmitButtonState();
      }
    }
  });

  fields.phone.addEventListener("input", () => {
    fields.phone.value = formatLithuanianPhone(fields.phone.value);
    touched.add("phone");
    renderFieldValidation("phone");
    updateSubmitButtonState();
  });

  Object.keys(fields).forEach((name) => {
    if (name === "phone") return;

    fields[name].addEventListener("input", () => {
      touched.add(name);
      renderFieldValidation(name);
      updateSubmitButtonState();
    });

    fields[name].addEventListener("blur", () => {
      touched.add(name);
      renderFieldValidation(name);
      updateSubmitButtonState();
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    let isFormValid = true;
    Object.keys(fields).forEach((name) => {
      touched.add(name);
      if (!renderFieldValidation(name)) {
        isFormValid = false;
      }
    });

    if (!isFormValid) {
      updateSubmitButtonState();
      return;
    }

    const formData = {
      firstName: fields.firstName.value.trim(),
      lastName: fields.lastName.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      address: fields.address.value.trim(),
      rating1: Number(fields.rating1.value),
      rating2: Number(fields.rating2.value),
      rating3: Number(fields.rating3.value),
    };

    console.log("Contact Form Data:", formData);

    const rawAverage = (formData.rating1 + formData.rating2 + formData.rating3) / 3;
    const formattedAverage = Number(rawAverage.toFixed(2));

    outputContainer.innerHTML = `
      <p><strong>First name:</strong> ${formData.firstName}</p>
      <p><strong>Last name:</strong> ${formData.lastName}</p>
      <p><strong>Email:</strong> ${formData.email}</p>
      <p><strong>Phone number:</strong> ${formData.phone}</p>
      <p><strong>Address:</strong> ${formData.address}</p>
      <p><strong>Design rating:</strong> ${formData.rating1}</p>
      <p><strong>Content clarity:</strong> ${formData.rating2}</p>
      <p><strong>Navigation ease:</strong> ${formData.rating3}</p>
      <div class="form-output-average">${formData.firstName} ${formData.lastName}: ${formattedAverage}</div>
    `;
    outputContainer.style.display = "block";
  });

  clearBtn.addEventListener("click", () => {
    form.reset();
    touched.clear();

    Object.keys(fields).forEach((name) => {
      fields[name].classList.remove("input-error", "input-valid");
      const errorEl = document.getElementById(`${name}-error`);
      if (errorEl) errorEl.textContent = "";
    });

    outputContainer.innerHTML = "";
    outputContainer.style.display = "none";
    submitBtn.disabled = true;
  });
}

function initCompetencyModule() {
  const STORAGE_KEY = "competencySkillsState";
  const STATUSES = ["Planned", "In Progress", "Completed"];

  const defaultSkills = [
    {
      name: "Deep Learning & PyTorch",
      status: "Planned",
      xp: 70,
      icon: "bi-cpu",
    },
    {
      name: "Docker & Cloud Deployment",
      status: "Planned",
      xp: 50,
      icon: "bi-cloud-check",
    },
    {
      name: "JavaScript DOM & Events",
      status: "In Progress",
      xp: 40,
      icon: "bi-filetype-js",
    },
    {
      name: "C++ Data Structures",
      status: "In Progress",
      xp: 30,
      icon: "bi-diagram-3",
    },
    {
      name: "Python & OOP Architecture",
      status: "Completed",
      xp: 60,
      icon: "bi-filetype-py",
    },
    {
      name: "Semantic HTML5 & CSS3",
      status: "Completed",
      xp: 60,
      icon: "bi-filetype-html",
    },
    {
      name: "MySQL Database Design",
      status: "Completed",
      xp: 50,
      icon: "bi-database",
    },
  ];

  const containers = {
    Planned: document.getElementById("cards-planned"),
    "In Progress": document.getElementById("cards-progress"),
    Completed: document.getElementById("cards-completed"),
  };

  if (!containers.Planned || !containers["In Progress"] || !containers.Completed) {
    return;
  }

  let skills = loadSkillsFromStorage();

  function loadSkillsFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return defaultSkills.map((skill) => ({ ...skill }));
      }
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length !== defaultSkills.length) {
        return defaultSkills.map((skill) => ({ ...skill }));
      }
      return defaultSkills.map((baseSkill, index) => {
        const savedSkill = parsed[index];
        const validStatus =
          savedSkill && STATUSES.includes(savedSkill.status)
            ? savedSkill.status
            : baseSkill.status;
        return {
          ...baseSkill,
          status: validStatus,
        };
      });
    } catch (error) {
      return defaultSkills.map((skill) => ({ ...skill }));
    }
  }

  function saveSkillsToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
    } catch (error) {
      console.error("Failed to save competency state:", error);
    }
  }

  function getLevelDetails(totalXp) {
    if (totalXp >= 300) {
      return {
        level: 4,
        rank: "Professional",
        progressPercent: 100,
        nextLabel: "Maximum Level Reached (Level 4 — Professional)",
        progressText: `100% (${totalXp} XP — Max Level)`,
      };
    }

    if (totalXp >= 150) {
      const percent = Math.round(((totalXp - 150) / (300 - 150)) * 100);
      return {
        level: 3,
        rank: "Specialist",
        progressPercent: percent,
        nextLabel: "Progress to Next Level (Level 4 — Professional)",
        progressText: `${percent}% (${totalXp} / 300 XP)`,
      };
    }

    if (totalXp >= 50) {
      const percent = Math.round(((totalXp - 50) / (150 - 50)) * 100);
      return {
        level: 2,
        rank: "Trainee",
        progressPercent: percent,
        nextLabel: "Progress to Next Level (Level 3 — Specialist)",
        progressText: `${percent}% (${totalXp} / 150 XP)`,
      };
    }

    const percent = Math.round((totalXp / 50) * 100);
    return {
      level: 1,
      rank: "Beginner",
      progressPercent: percent,
      nextLabel: "Progress to Next Level (Level 2 — Trainee)",
      progressText: `${percent}% (${totalXp} / 50 XP)`,
    };
  }

  function getStatusSelectClass(status) {
    if (status === "Completed") return "status-completed";
    if (status === "In Progress") return "status-progress";
    return "status-planned";
  }

  function renderSkillCards() {
    containers.Planned.innerHTML = "";
    containers["In Progress"].innerHTML = "";
    containers.Completed.innerHTML = "";

    const counts = {
      Planned: 0,
      "In Progress": 0,
      Completed: 0,
    };

    skills.forEach((skill, index) => {
      counts[skill.status] += 1;

      const card = document.createElement("div");
      card.className = "skill-card";

      const titleRow = document.createElement("div");
      titleRow.className = "skill-card-title";

      const iconEl = document.createElement("i");
      iconEl.className = `bi ${skill.icon}`;

      const nameEl = document.createElement("h5");
      nameEl.textContent = skill.name;

      titleRow.appendChild(iconEl);
      titleRow.appendChild(nameEl);

      const footerRow = document.createElement("div");
      footerRow.className = "skill-card-footer";

      const statusSelect = document.createElement("select");
      statusSelect.className = `skill-status-select ${getStatusSelectClass(skill.status)}`;
      statusSelect.setAttribute("aria-label", `Change status for ${skill.name}`);

      STATUSES.forEach((statusOption) => {
        const option = document.createElement("option");
        option.value = statusOption;
        option.textContent = statusOption;
        if (skill.status === statusOption) {
          option.selected = true;
        }
        statusSelect.appendChild(option);
      });

      statusSelect.addEventListener("change", (event) => {
        handleSkillStatusChange(index, event.target.value);
      });

      const xpTag = document.createElement("span");
      xpTag.className = "xp-tag";
      xpTag.textContent = `${skill.xp} XP`;

      footerRow.appendChild(statusSelect);
      footerRow.appendChild(xpTag);

      card.appendChild(titleRow);
      card.appendChild(footerRow);

      containers[skill.status].appendChild(card);
    });

    const countPlannedEl = document.getElementById("count-planned");
    const countProgressEl = document.getElementById("count-progress");
    const countCompletedEl = document.getElementById("count-completed");

    if (countPlannedEl) {
      countPlannedEl.textContent = `${counts.Planned} ${counts.Planned === 1 ? "skill" : "skills"}`;
    }
    if (countProgressEl) {
      countProgressEl.textContent = `${counts["In Progress"]} ${counts["In Progress"] === 1 ? "skill" : "skills"}`;
    }
    if (countCompletedEl) {
      countCompletedEl.textContent = `${counts.Completed} ${counts.Completed === 1 ? "skill" : "skills"}`;
    }
  }

  function updateProgressAndStats() {
    const totalSkills = skills.length;
    const completedSkills = skills.filter((skill) => skill.status === "Completed");
    const completedCount = completedSkills.length;
    const totalXp = completedSkills.reduce((sum, skill) => sum + skill.xp, 0);
    const completionRate =
      totalSkills > 0 ? Math.round((completedCount / totalSkills) * 100) : 0;

    const levelDetails = getLevelDetails(totalXp);

    const currentXpEl = document.getElementById("current-xp");
    const currentLevelEl = document.getElementById("current-level");
    const currentRankEl = document.getElementById("current-rank");
    const xpNextLabelEl = document.getElementById("xp-next-label");
    const xpProgressTextEl = document.getElementById("xp-progress-text");
    const xpBarFillEl = document.getElementById("xp-bar-fill");

    if (currentXpEl) currentXpEl.textContent = `${totalXp} XP`;
    if (currentLevelEl) currentLevelEl.textContent = `Level ${levelDetails.level}`;
    if (currentRankEl) currentRankEl.textContent = levelDetails.rank;
    if (xpNextLabelEl) xpNextLabelEl.textContent = levelDetails.nextLabel;
    if (xpProgressTextEl) xpProgressTextEl.textContent = levelDetails.progressText;
    if (xpBarFillEl) xpBarFillEl.style.width = `${levelDetails.progressPercent}%`;

    const statTotalEl = document.getElementById("stat-total-skills");
    const statCompletedEl = document.getElementById("stat-completed-skills");
    const statRateEl = document.getElementById("stat-completion-rate");

    if (statTotalEl) statTotalEl.textContent = String(totalSkills);
    if (statCompletedEl) statCompletedEl.textContent = String(completedCount);
    if (statRateEl) statRateEl.textContent = `${completionRate}%`;
  }

  function handleSkillStatusChange(skillIndex, newStatus) {
    if (!STATUSES.includes(newStatus)) return;
    skills[skillIndex].status = newStatus;
    saveSkillsToStorage();
    renderSkillCards();
    updateProgressAndStats();
  }

  renderSkillCards();
  updateProgressAndStats();
}