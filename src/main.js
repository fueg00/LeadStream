import './style.css';

// Contact form handling
const form = document.getElementById('contactForm');
const successEl = document.getElementById('formSuccess');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : 'Claim My Free Leads →';

    const name = form.querySelector('input[placeholder="Your Name"]').value.trim();
    const email = form.querySelector('input[placeholder="Email Address"]').value.trim();
    const phone = form.querySelector('input[placeholder="Phone Number"]').value.trim();
    const trade = form.querySelector('select').value;

    if (!name || !email || !phone || !trade) {
      alert('Please fill in all fields.');
      return;
    }

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, phone, trade })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit form.');
      }

      // Show success message with the submitter's name
      const successTitle = successEl.querySelector('.contact__success-title');
      if (successTitle) {
        successTitle.textContent = `Thanks, ${name}!`;
      }

      form.style.display = 'none';
      successEl.style.display = 'block';

      // Scroll down slightly so the user sees the success
      setTimeout(() => {
        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);

    } catch (err) {
      console.error('Error submitting lead capture form:', err);
      alert(err.message || 'An error occurred while submitting. Please try again.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}

// Intersection Observer for fade-in animations
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Observe sections for entrance animation
document.querySelectorAll('.target__card, .step, .pricing__card').forEach((el) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(el);
});
