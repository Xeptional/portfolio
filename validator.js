const form = document.querySelector('form');
form.setAttribute('novalidate', true);



form.addEventListener('blur', e => {
  const error = hasError(e.target);

  if(error) {
    showError(e.target, error);;
    return
  }

  removeError(e.target);
}, true);

const hasError = (field) => {
  if(field.type === 'button') return;

  const validity = field.validity;
  if(validity.valid) return;

  if(validity.valueMissing) {
    return "Please fill out this field";
  }
  if(validity.typeMismatch) {
    return `Please enter a valid ${field.placeholder}`;
  }
  if(validity.patternMismatch) {
    return "Please match the required format";
  }

  return "The value you entered for this field is invalid";
}

const showError = (field, error) => {
  field.classList.add('error');

  if(!field.id) return;

  const fieldErr = document.querySelector(`#${field.id} + span.error-message`);

  field.setAttribute('aria-describedby', fieldErr.id);

  fieldErr.innerHTML = error;
  fieldErr.classList.add('active');
}

const removeError = (field) => {
  field.classList.remove('error');
  field.removeAttribute('aria-describedby');

  if(!field.id) return;

  const fieldErr = document.querySelector(`#${field.id} + span.error-message`);
  if(!fieldErr) return;
  
  fieldErr.innerHTML = "";
  fieldErr.classList.remove('active');
}

form.addEventListener('submit', (e) => {
  const fields = e.target.elements;

  let hasErrors = false;

  for(let i = 0; i < fields.length; i++) {
    const error = hasError(fields[i]);

    if(error) {
      showError(fields[i], error);

      if(!hasErrors) {
        fields[i].focus();
        hasErrors = true;
      }
    }
  }

  if(hasErrors) {
    e.preventDefault();
  }

}, false);