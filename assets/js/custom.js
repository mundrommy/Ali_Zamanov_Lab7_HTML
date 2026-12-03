document.addEventListener("DOMContentLoaded", () => {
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
});