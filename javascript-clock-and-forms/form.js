function validateForm(name) {
    return typeof name === "string" && name.trim().length > 0;
}

function submitForm(event, page = document) {
    event.preventDefault();
    const input = page.getElementById("fname");
    const result = page.getElementById("result");
    const valid = validateForm(input.value);

    input.setAttribute("aria-invalid", String(!valid));
    if (!valid) {
        result.textContent = "First name must be filled out";
        input.focus();
        return false;
    }

    result.textContent = `Hello, ${input.value.trim()}!`;
    return true;
}

if (typeof window !== "undefined") {
    document.getElementById("myForm").addEventListener("submit", event => submitForm(event));
}

if (typeof module !== "undefined") {
    module.exports = { validateForm, submitForm };
}
