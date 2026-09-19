import './style.css'

/* ===== Navbar scroll effect ===== */
const navbar = document.getElementById('navbar')
const backToTop = document.getElementById('backToTop')

window.addEventListener('scroll', () => {
  const scrolled = window.scrollY > 50
  navbar.classList.toggle('scrolled', scrolled)
  backToTop.classList.toggle('show', window.scrollY > 400)
})

/* ===== Mobile nav toggle ===== */
const navToggle = document.getElementById('navToggle')
const navLinks = document.getElementById('navLinks')

navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open')
  navToggle.classList.toggle('open', open)
  navToggle.setAttribute('aria-expanded', open)
})

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open')
    navToggle.classList.remove('open')
    navToggle.setAttribute('aria-expanded', 'false')
  })
})

/* ===== Active nav link on scroll ===== */
const sections = document.querySelectorAll('section[id]')
const navLinkEls = document.querySelectorAll('.nav-link')

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 100
  let current = ''
  sections.forEach((section) => {
    if (scrollY >= section.offsetTop) current = section.id
  })
  navLinkEls.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`)
  })
})

/* ===== Typing effect ===== */
const roles = ['Full Stack Developer', 'UI/UX Enthusiast', 'Open Source Contributor', 'Problem Solver']
const typedEl = document.getElementById('typedText')
let roleIndex = 0
let charIndex = 0
let isDeleting = false

function typeLoop() {
  const current = roles[roleIndex]
  if (isDeleting) {
    charIndex--
  } else {
    charIndex++
  }
  typedEl.textContent = current.substring(0, charIndex)

  let delay = isDeleting ? 50 : 100
  if (!isDeleting && charIndex === current.length) {
    delay = 2000
    isDeleting = true
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false
    roleIndex = (roleIndex + 1) % roles.length
    delay = 400
  }
  setTimeout(typeLoop, delay)
}
typeLoop()

/* ===== Reveal on scroll ===== */
const revealEls = document.querySelectorAll('.reveal')
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80)
        revealObserver.unobserve(entry.target)
      }
    })
  },
  { threshold: 0.15 }
)
revealEls.forEach((el) => revealObserver.observe(el))

/* ===== Skill bar animation ===== */
const skillBars = document.querySelectorAll('.skill-bar')
const skillObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.bar-fill')
        const level = entry.target.dataset.level
        fill.style.width = level + '%'
        skillObserver.unobserve(entry.target)
      }
    })
  },
  { threshold: 0.3 }
)
skillBars.forEach((bar) => skillObserver.observe(bar))

/* ===== Counter animation ===== */
const counters = document.querySelectorAll('.stat-number')
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target
        const target = parseInt(el.dataset.count, 10)
        const duration = 1500
        const start = performance.now()
        function update(now) {
          const progress = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          el.textContent = Math.floor(eased * target)
          if (progress < 1) requestAnimationFrame(update)
          else el.textContent = target + '+'
        }
        requestAnimationFrame(update)
        counterObserver.unobserve(el)
      }
    })
  },
  { threshold: 0.5 }
)
counters.forEach((c) => counterObserver.observe(c))

/* ===== Project filter ===== */
const filterBtns = document.querySelectorAll('.filter-btn')
const projectCards = document.querySelectorAll('.project-card')

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    const filter = btn.dataset.filter
    projectCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter
      card.classList.toggle('hide', !match)
    })
  })
})

/* ===== Contact form validation ===== */
const form = document.getElementById('contactForm')
const formSuccess = document.getElementById('formSuccess')

const validators = {
  name: (value) => {
    if (!value.trim()) return 'Please enter your name.'
    if (value.trim().length < 2) return 'Name must be at least 2 characters.'
    if (!/^[a-zA-Z\s'-]+$/.test(value.trim())) return 'Name contains invalid characters.'
    return ''
  },
  email: (value) => {
    if (!value.trim()) return 'Please enter your email.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) return 'Please enter a valid email address.'
    return ''
  },
  subject: (value) => {
    if (!value.trim()) return 'Please enter a subject.'
    if (value.trim().length < 3) return 'Subject must be at least 3 characters.'
    return ''
  },
  message: (value) => {
    if (!value.trim()) return 'Please enter a message.'
    if (value.trim().length < 10) return 'Message must be at least 10 characters.'
    return ''
  },
}

function validateField(name) {
  const input = document.getElementById(name)
  const errorEl = document.getElementById(name + 'Error')
  const error = validators[name](input.value)
  if (error) {
    input.classList.add('invalid')
    errorEl.textContent = error
    errorEl.classList.add('show')
    return false
  }
  input.classList.remove('invalid')
  errorEl.classList.remove('show')
  return true
}

Object.keys(validators).forEach((name) => {
  const input = document.getElementById(name)
  input.addEventListener('blur', () => validateField(name))
  input.addEventListener('input', () => {
    if (input.classList.contains('invalid')) validateField(name)
  })
})

form.addEventListener('submit', (e) => {
  e.preventDefault()
  let valid = true
  Object.keys(validators).forEach((name) => {
    if (!validateField(name)) valid = false
  })
  if (!valid) {
    const firstInvalid = form.querySelector('.invalid')
    firstInvalid?.focus()
    return
  }
  formSuccess.classList.add('show')
  form.reset()
  setTimeout(() => formSuccess.classList.remove('show'), 5000)
})

/* ===== Footer year ===== */
document.getElementById('year').textContent = new Date().getFullYear()
