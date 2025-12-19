const SUPABASE_URL = 'https://itsokquywlklwcrnkjlg.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0c29rcXV5d2xrbHdjcm5ramxnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0NTI2NDAsImV4cCI6MjA4MTAyODY0MH0.uG7Q1QSf7CwxQLWiM0Kw4trO-dH_-97SCRa4SjSyqJM';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Sponsors laden van Supabase en in ticker weergeven
async function loadSponsorsToTicker() {
  try {
    const { data, error } = await supabaseClient.from('sponsors').select('*');
    if (error) {
      console.error('Fout bij laden sponsors:', error);
      return;
    }

    const tickerContent = document.getElementById('sponsor-ticker-content');
    if (!tickerContent) return;

    // Clear oude content
    tickerContent.innerHTML = '';

    // Combineer Supabase sponsors
    const allSponsors = [];
    
    // Voeg Supabase sponsors toe (en dubbel)
    if (data && data.length > 0) {
      data.forEach(sponsor => {
        allSponsors.push({
          name: sponsor.name,
          url: sponsor.url,
          logo_url: sponsor.logo_url
        });
      });
    }

    // Voeg Supabase sponsors nog een keer toe (maar niet direct achter elkaar)
    if (data && data.length > 0) {
      data.forEach(sponsor => {
        allSponsors.push({
          name: sponsor.name,
          url: sponsor.url,
          logo_url: sponsor.logo_url
        });
      });
    }

    // Render alle sponsors
    if (allSponsors.length > 0) {
      allSponsors.forEach(sponsor => {
        const button = document.createElement('button');
        button.className = 'flex items-center bg-gray-100 px-6 py-4 rounded transition hover:bg-primary hover:text-white focus:outline-none';
        button.onclick = () => window.open(sponsor.url, '_blank');
        
        button.innerHTML = `
          <div class="w-8 h-8 flex items-center justify-center mr-2">
            <img src="${sponsor.logo_url}" alt="${sponsor.name}" class="max-w-full max-h-full" style="width: auto; height: auto;">
          </div>
          <span class="font-medium">${sponsor.name}</span>
        `;
        
        tickerContent.appendChild(button);
      });
    }

    // Clone voor naadloze loop
    const tickerClone = document.getElementById('sponsor-ticker-content-clone');
    if (tickerClone) {
      tickerClone.innerHTML = tickerContent.innerHTML;
    }

    // Zorg ervoor dat beide tickers dezelfde breedte hebben voor gelijke afstand
    const tickerContainer = document.querySelector('.sponsor-ticker');
    if (tickerContainer) {
      setTimeout(() => {
        const firstWidth = tickerContent.offsetWidth;
        if (firstWidth > 0) {
          // Beide containers hebben dezelfde breedte
          const contentWidth = firstWidth;
          const animationDuration = (contentWidth * 2) / 175; // Sneller: was /50, nu /80
          tickerContainer.style.animationDuration = `${animationDuration}s`;
        }
      }, 100);
    }
  } catch (err) {
    console.error('Error loading sponsors:', err);
  }
}

// Mobiel menu functionaliteit
document.addEventListener("DOMContentLoaded", function () {
  // Load sponsors van Supabase
  loadSponsorsToTicker();

  // Geschiedenis icoon rotatie
  const historyIcon = document.getElementById('history-icon');
  if (historyIcon) {
    historyIcon.addEventListener('click', function() {
      this.classList.add('rotating');
      setTimeout(() => {
        this.classList.remove('rotating');
      }, 2000);
    });
  }

  const mobileMenuButton = document.querySelector(".md\\:hidden button");

  if (mobileMenuButton) {
    // Maak mobiel menu
    const mobileMenu = document.createElement("div");
    mobileMenu.className =
      "fixed inset-0 bg-black bg-opacity-80 z-50 transform translate-x-full transition-transform duration-300 ease-in-out";
    mobileMenu.innerHTML = `
      <div class="h-full w-3/4 ml-auto bg-white flex flex-col">
          <div class="flex justify-between items-center p-6 border-b">
              <span class="text-2xl font-['Pacifico'] text-gray-800">TTV Trias</span>
              <button class="text-gray-800 focus:outline-none">
                  <div class="w-6 h-6 flex items-center justify-center">
                      <i class="ri-close-line ri-lg"></i>
                  </div>
              </button>
          </div>
          <div class="flex-1 overflow-y-auto">
              <div class="py-2 px-6 border-b">
                  <a href="#" class="block py-3 text-gray-800 font-medium">Home</a>
              </div>
              <div class="py-2 px-6 border-b">
                  <div class="flex justify-between items-center py-3">
                      <span class="text-gray-800 font-medium">Vereniging</span>
                      <div class="w-5 h-5 flex items-center justify-center">
                          <i class="ri-arrow-down-s-line"></i>
                      </div>
                  </div>
                  <div class="pl-4 pb-2 hidden">
                      <a href="#" class="block py-2 text-gray-600">Over ons</a>
                      <a href="#" class="block py-2 text-gray-600">Bestuur</a>
                      <a href="#" class="block py-2 text-gray-600">Geschiedenis</a>
                      <a href="#" class="block py-2 text-gray-600">Accommodatie</a>
                  </div>
              </div>
              <div class="py-2 px-6 border-b">
                  <div class="flex justify-between items-center py-3">
                      <span class="text-gray-800 font-medium">Teams</span>
                      <div class="w-5 h-5 flex items-center justify-center">
                          <i class="ri-arrow-down-s-line"></i>
                      </div>
                  </div>
                  <div class="pl-4 pb-2 hidden">
                      <a href="#" class="block py-2 text-gray-600">Senioren</a>
                      <a href="#" class="block py-2 text-gray-600">Jeugd</a>
                      <a href="#" class="block py-2 text-gray-600">Competitie</a>
                  </div>
              </div>
              <div class="py-2 px-6 border-b">
                  <a href="#trainingen" class="block py-3 text-gray-800 font-medium">Trainingen</a>
              </div>
              <div class="py-2 px-6 border-b">
                  <a href="#nieuws" class="block py-3 text-gray-800 font-medium">Nieuws</a>
              </div>
              <div class="py-2 px-6 border-b">
                  <a href="#agenda" class="block py-3 text-gray-800 font-medium">Agenda</a>
              </div>
              <div class="py-2 px-6 border-b">
                  <a href="#contact" class="block py-3 text-gray-800 font-medium">Contact</a>
              </div>
          </div>
          <div class="p-6">
              <a href="#word-lid" class="block w-full bg-primary hover:bg-red-700 text-white font-bold py-3 px-6 rounded text-center">Word lid</a>
          </div>
      </div>
    `;
    document.body.appendChild(mobileMenu);

    // Toggle mobiel menu
    mobileMenuButton.addEventListener("click", function () {
      mobileMenu.classList.toggle("translate-x-full");
      document.body.classList.toggle("overflow-hidden");
    });

    // Sluitknop
    const closeButton =
      mobileMenu.querySelector(".ri-close-line").parentElement.parentElement;
    closeButton.addEventListener("click", function () {
      mobileMenu.classList.add("translate-x-full");
      document.body.classList.remove("overflow-hidden");
    });

    // Dropdown toggles
    const dropdownToggles = mobileMenu.querySelectorAll(
      ".flex.justify-between.items-center",
    );
    dropdownToggles.forEach((toggle) => {
      toggle.addEventListener("click", function () {
        const dropdown = this.nextElementSibling;
        dropdown.classList.toggle("hidden");
        const arrow = this.querySelector(".ri-arrow-down-s-line");
        arrow.classList.toggle("ri-arrow-up-s-line");
        arrow.classList.toggle("ri-arrow-down-s-line");
      });
    });

    // Smooth scroll en sluit menu na klik op link (mobiel menu)
    mobileMenu.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          mobileMenu.classList.add("translate-x-full");
          document.body.classList.remove("overflow-hidden");
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  // Sponsors ticker functionaliteit
  const tickerContainer = document.querySelector(".sponsor-ticker");
  if (tickerContainer) {
    const firstTickerContent = tickerContainer.querySelector(
      ".sponsor-ticker > div:first-child",
    );
    // const secondTickerContent = tickerContainer.querySelector(
    //   ".sponsor-ticker > div:last-child",
    // );

    // Clone de eerste ticker content voor een naadloze loop
    const clonedContent = firstTickerContent.cloneNode(true);
    tickerContainer.appendChild(clonedContent);

    // Pas animatieduur aan op basis van content breedte
    const contentWidth = firstTickerContent.offsetWidth;
    const animationDuration = contentWidth / 50; // Pas snelheid aan indien gewenst

    tickerContainer.style.animationDuration = `${animationDuration}s`;

    // Pauzeer animatie bij hover
    tickerContainer.addEventListener("mouseenter", function () {
      this.style.animationPlayState = "paused";
    });

    tickerContainer.addEventListener("mouseleave", function () {
      this.style.animationPlayState = "running";
    });
  }

  // Smooth scroll voor desktop navbar
  document.querySelectorAll('nav a[href^="#"]').forEach(link => {
    link.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // === MAANDKALENDER LOGICA ===
  let currentDate = new Date();
  let currentYear = currentDate.getFullYear();
  let currentMonth = currentDate.getMonth();

  const monthNames = [
    "Januari", "Februari", "Maart", "April", "Mei", "Juni",
    "Juli", "Augustus", "September", "Oktober", "November", "December"
  ];

  // Haal evenementen op uit de database en render de kalender
  async function renderMonthCalendar(year, month) {
    const monthLabel = document.getElementById("month-label");
    const calendar = document.getElementById("calendar");
    
    if (!monthLabel || !calendar) {
      console.error('Agenda-elementen niet gevonden');
      return;
    }

    monthLabel.textContent = `${monthNames[month]} ${year}`;

    // Haal evenementen op voor deze maand
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const { data: events, error } = await supabaseClient
      .from('events')
      .select('*')
      .gte('date', firstDay.toISOString().split('T')[0])
      .lte('date', lastDay.toISOString().split('T')[0])
      .order('date', { ascending: true });

    if (error) {
      console.error('Fout bij ophalen evenementen:', error);
    }

    // Sorteer JavaScript-side op date en start_time
    if (events) {
      events.sort((a, b) => {
        // Eerst sorteren op datum
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare !== 0) {
          return dateCompare;
        }
        
        // Als dezelfde datum, sorteren op tijd
        // All-day events (geen time) komen eerst
        if (!a.start_time && b.start_time) return -1;
        if (a.start_time && !b.start_time) return 1;
        if (!a.start_time && !b.start_time) return 0;
        
        // Beide hebben een tijd, sorteren op tijd
        return a.start_time.localeCompare(b.start_time);
      });
    }

    // Bereken kalenderstructuur
    const firstWeekday = (firstDay.getDay() + 6) % 7; // Maandag = 0
    const daysInMonth = lastDay.getDate();
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    let html = '';
    let day = 1;
    let nextMonthDay = 1;

    // Genereer 6 weken (genoeg voor elke maand)
    for (let week = 0; week < 6; week++) {
      html += '<tr>';
      for (let weekday = 0; weekday < 7; weekday++) {
        if (week === 0 && weekday < firstWeekday) {
          // Vorige maand (grijs)
          const prevDay = prevMonthLastDay - firstWeekday + weekday + 1;
          html += `<td class="border p-2 text-gray-400 bg-gray-50">${prevDay}</td>`;
        } else if (day > daysInMonth) {
          // Volgende maand (grijs)
          html += `<td class="border p-2 text-gray-400 bg-gray-50">${nextMonthDay++}</td>`;
        } else {
          // Huidige maand
          const currentDay = day;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(currentDay).padStart(2, '0')}`;
          
          // Zoek evenementen voor deze dag
          const dayEvents = events ? events.filter(e => e.date === dateStr) : [];
          
          // Check of het vandaag is
          const today = new Date();
          const isToday = (currentDay === today.getDate() && month === today.getMonth() && year === today.getFullYear());
          
          let eventsHtml = '';
          if (dayEvents.length > 0) {
            eventsHtml = dayEvents.map(event => {
              const eventType = event.type || 'algemeen';
              let colorClass = 'bg-indigo-500';
              
              // Zet kleur afhankelijk van type
              if (eventType === 'competitie') colorClass = 'bg-blue-500';
              else if (eventType === 'training') colorClass = 'bg-green-500';
              else if (eventType === 'evenement') colorClass = 'bg-yellow-500';
              else if (eventType === 'algemeen') colorClass = 'bg-indigo-500';
              
              // Format tijd
              let timeText = '';
              if (event.all_day) {
                timeText = '';
              } else if (event.start_time) {
                timeText = ' ' + event.start_time.substring(0, 5);
              }
              
              return `<div class="text-xs mt-1 ${colorClass} text-white px-1 rounded truncate flex justify-between" title="${event.title}${timeText}">
                <span class="font-bold">${event.title}</span>
                ${timeText ? `<span class="ml-1 font-bold">${timeText}</span>` : ''}
              </div>`;
            }).join('');
          }
          
          html += `<td class="border p-2 align-top ${isToday ? 'bg-yellow-50' : ''} hover:bg-gray-50 cursor-pointer" onclick="showDayEvents('${dateStr}')">
            <div class="font-semibold ${isToday ? 'text-primary' : ''}">${currentDay}</div>
            ${eventsHtml}
          </td>`;
          day++;
        }
      }
      html += '</tr>';
      if (day > daysInMonth && nextMonthDay > 7) break;
    }

    const tbody = calendar.querySelector('tbody');
    if (tbody) {
      tbody.innerHTML = html;
    }

    // Update ook de aankomende evenementen sectie
    await loadUpcomingEvents();
  }

  // Haal de aankomende evenementen op en toon ze
  async function loadUpcomingEvents() {
    const today = new Date().toISOString().split('T')[0];
    
    const { data: events, error } = await supabaseClient
      .from('events')
      .select('*')
      .gte('date', today)
      .order('date', { ascending: true })
      .limit(2);

    if (error) {
      console.error('Fout bij ophalen aankomende evenementen:', error);
      return;
    }

    // Sorteer events op date dan start_time
    if (events) {
      events.sort((a, b) => {
        // Eerst sorteren op datum
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare !== 0) {
          return dateCompare;
        }
        
        // Als dezelfde datum, sorteren op tijd
        // All-day events (geen time) komen eerst
        if (!a.start_time && b.start_time) return -1;
        if (a.start_time && !b.start_time) return 1;
        if (!a.start_time && !b.start_time) return 0;
        
        // Beide hebben een tijd, sorteren op tijd
        return a.start_time.localeCompare(b.start_time);
      });
    }

    // Vind de container voor aankomende evenementen
    const container = document.querySelector('#agenda .grid.grid-cols-1.md\\:grid-cols-2');
    if (!container || !events || events.length === 0) return;

    // Genereer HTML voor de evenementen
    container.innerHTML = events.map(event => {
      const date = new Date(event.date);
      const day = date.getDate();
      
      let colorClass = 'bg-primary';
      if (event.type === 'Training') colorClass = 'bg-blue-500';
      else if (event.type === 'Clubdag') colorClass = 'bg-green-500';
      
      return `
        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center mb-4">
            <div class="${colorClass} w-12 h-12 rounded-full flex items-center justify-center text-white font-bold mr-4">
              ${day}
            </div>
            <div>
              <h4 class="text-lg font-bold text-gray-800">${event.title}</h4>
              <p class="text-gray-600">${date.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
          </div>
          <p class="text-gray-600 mb-4">${event.description || 'Geen beschrijving beschikbaar.'}</p>
        </div>
      `;
    }).join('');
  }

  // Event listeners voor navigatie
  const prevBtn = document.getElementById("month-prev");
  const nextBtn = document.getElementById("month-next");

  if (prevBtn) {
    prevBtn.onclick = function () {
      if (currentMonth === 0) {
        currentMonth = 11;
        currentYear--;
      } else {
        currentMonth--;
      }
      renderMonthCalendar(currentYear, currentMonth);
    };
  }

  if (nextBtn) {
    nextBtn.onclick = function () {
      if (currentMonth === 11) {
        currentMonth = 0;
        currentYear++;
      } else {
        currentMonth++;
      }
      renderMonthCalendar(currentYear, currentMonth);
    };
  }

  // Render kalender bij laden van de pagina
  renderMonthCalendar(currentYear, currentMonth);

  // === CONTACTFORMULIER ===
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      
      const feedback = document.getElementById('form-feedback');
      const submitBtn = this.querySelector('button[type="submit"]');
      
      const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('message').value
      };

      submitBtn.disabled = true;
      submitBtn.textContent = 'Verzenden...';
      feedback.textContent = '';

      const { error } = await supabaseClient
        .from('messages')
        .insert([formData]);

      if (error) {
        feedback.textContent = 'Er is een fout opgetreden. Probeer het later opnieuw.';
        feedback.className = 'mt-4 text-sm text-red-600';
      } else {
        feedback.textContent = 'Bedankt voor uw bericht! We nemen zo spoedig mogelijk contact met u op.';
        feedback.className = 'mt-4 text-sm text-green-600';
        contactForm.reset();
      }

      submitBtn.disabled = false;
      submitBtn.textContent = 'Verstuur bericht';
    });
  }
});

// Modal sluiten
const modalCloseBtn = document.getElementById("event-modal-close");
if (modalCloseBtn) {
  modalCloseBtn.onclick = function() {
    document.getElementById("event-modal").classList.add("hidden");
  };
}

// --- Lidmaatschap Modal ---
function showMembershipModal() {
  document.getElementById('membership-modal').classList.remove('hidden');
}

function closeMembershipModal() {
  document.getElementById('membership-modal').classList.add('hidden');
  document.getElementById('membership-form').reset();
  document.getElementById('membership-feedback').textContent = '';
}

// Membership form submit
document.addEventListener('DOMContentLoaded', () => {
  const membershipForm = document.getElementById('membership-form');
  if (membershipForm) {
    membershipForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const feedback = document.getElementById('membership-feedback');
      
      const firstName = document.getElementById('membership-firstname').value;
      const lastName = document.getElementById('membership-lastname').value;
      const email = document.getElementById('membership-email').value;
      const phone = document.getElementById('membership-phone').value;
      const terms = document.getElementById('membership-terms').checked;

      if (!terms) {
        feedback.textContent = 'Je moet de voorwaarden accepteren.';
        feedback.className = 'text-sm mt-2 text-red-600';
        return;
      }

      try {
        const { data, error } = await supabaseClient.from('memberships').insert([
          {
            first_name: firstName,
            last_name: lastName,
            email: email,
            phone: phone || null,
            created_at: new Date().toISOString()
          }
        ]);

        if (error) {
          feedback.textContent = 'Fout bij indienen aanvraag: ' + error.message;
          feedback.className = 'text-sm mt-2 text-red-600';
        } else {
          feedback.textContent = 'Je aanvraag is succesvol ingediend! We nemen spoedig contact met je op.';
          feedback.className = 'text-sm mt-2 text-green-600';
          setTimeout(() => {
            closeMembershipModal();
            membershipForm.reset();
          }, 2000);
        }
      } catch (err) {
        feedback.textContent = 'Er is een fout opgetreden.';
        feedback.className = 'text-sm mt-2 text-red-600';
        console.error(err);
      }
    });
  }

  // Modal sluiten bij klik buiten
  const membershipModal = document.getElementById('membership-modal');
  if (membershipModal) {
    membershipModal.addEventListener('click', (e) => {
      if (e.target === membershipModal) {
        closeMembershipModal();
      }
    });
  }
});

// --- Scroll-to-top functie ---
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

// --- Trainingsschema ---
async function loadTrainingSchedule() {
  const scheduleContainer = document.getElementById('trainings-schedule');
  if (!scheduleContainer) return;

  scheduleContainer.innerHTML = '<p>Trainingen laden...</p>';

  const { data, error } = await supabaseClient.from('trainings').select('*').order('order_index', { ascending: true });

  if (error) {
    scheduleContainer.innerHTML = '<p class="text-red-500">Kon trainingen niet laden.</p>';
    console.error(error);
    return;
  }

  if (data.length === 0) {
    scheduleContainer.innerHTML = '<p>Geen trainingen beschikbaar.</p>';
    return;
  }

  const days = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'];
  const groupedByDay = {};
  
  days.forEach(day => {
    groupedByDay[day] = [];
  });

  data.forEach(training => {
    if (groupedByDay[training.day_of_week]) {
      groupedByDay[training.day_of_week].push(training);
    }
  });

  let html = '';
  days.forEach(day => {
    if (groupedByDay[day].length > 0) {
      html += `<div class="mb-6 pb-6 border-b last:border-b-0">
        <h3 class="text-xl font-bold text-gray-800 mb-3">${day}</h3>
        <div class="space-y-3">`;
      
      groupedByDay[day].forEach(training => {
        html += `<div class="bg-gray-50 p-4 rounded-md">
          <div class="flex justify-between items-start">
            <div>
              <p class="font-semibold text-gray-800">${training.start_time} - ${training.end_time}</p>
              <p class="text-gray-600">${training.group_name}</p>
              ${training.trainers ? `<p class="text-sm text-gray-500">Trainers: ${training.trainers}</p>` : ''}
            </div>
            <span class="text-xs bg-primary text-white px-2 py-1 rounded">${training.type === 'vrij-spelen' ? 'Vrij Spelen' : 'Training'}</span>
          </div>
        </div>`;
      });

      html += `</div></div>`;
    }
  });

  scheduleContainer.innerHTML = html;
}

// --- Contributies ---
async function loadContributions() {
  const contributionsContainer = document.getElementById('contributions-list');
  if (!contributionsContainer) return;

  contributionsContainer.innerHTML = '<p>Contributies laden...</p>';

  const { data, error } = await supabaseClient.from('contributions').select('*').order('created_at', { ascending: true });

  if (error) {
    contributionsContainer.innerHTML = '<p class="text-red-500">Kon contributies niet laden.</p>';
    console.error(error);
    return;
  }

  if (data.length === 0) {
    contributionsContainer.innerHTML = '<p>Geen contributies beschikbaar.</p>';
    return;
  }

  contributionsContainer.innerHTML = data.map(contrib => `
    <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
      <h3 class="text-lg font-bold text-gray-800 mb-2">${contrib.name}</h3>
      ${contrib.age_group ? `<p class="text-sm text-gray-600 mb-2">${contrib.age_group}</p>` : ''}
      ${contrib.description ? `<p class="text-gray-600 text-sm mb-3">${contrib.description}</p>` : ''}
      <p class="text-2xl font-bold text-primary">€${parseFloat(contrib.price).toFixed(2)}</p>
    </div>
  `).join('');
}

// Load trainingen en contributies op page load
document.addEventListener('DOMContentLoaded', () => {
  loadTrainingSchedule();
  loadContributions();
});

// --- Dag Evenementen Modal ---
async function showDayEvents(dateStr) {
  const modal = document.getElementById('day-events-modal');
  const dateElement = document.getElementById('day-events-date');
  const eventsList = document.getElementById('day-events-list');
  
  if (!modal || !dateElement || !eventsList) return;

  // Format de datum voor weergave
  const date = new Date(dateStr + 'T00:00:00');
  const dayNames = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'];
  const monthNames = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  
  const dayName = dayNames[date.getDay()];
  const day = date.getDate();
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  
  dateElement.textContent = `${dayName}, ${day} ${month} ${year}`;

  // Haal evenementen voor deze dag op
  const { data: events, error } = await supabaseClient
    .from('events')
    .select('*')
    .eq('date', dateStr)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Fout bij ophalen evenementen:', error);
    eventsList.innerHTML = '<p class="text-red-500">Kon evenementen niet laden.</p>';
    modal.classList.remove('hidden');
    return;
  }

  if (!events || events.length === 0) {
    eventsList.innerHTML = '<p class="text-gray-500">Geen evenementen gepland voor deze dag.</p>';
  } else {
    eventsList.innerHTML = events.map(event => {
      const eventType = event.type || 'algemeen';
      let colorClass = 'bg-indigo-100 border-indigo-300 text-indigo-900';
      let colorBadge = 'bg-indigo-500';
      let typeLabel = 'Algemeen';
      
      if (eventType === 'competitie') {
        colorClass = 'bg-blue-100 border-blue-300 text-blue-900';
        colorBadge = 'bg-blue-500';
        typeLabel = 'Competitie';
      } else if (eventType === 'training') {
        colorClass = 'bg-green-100 border-green-300 text-green-900';
        colorBadge = 'bg-green-500';
        typeLabel = 'Training';
      } else if (eventType === 'evenement') {
        colorClass = 'bg-yellow-100 border-yellow-300 text-yellow-900';
        colorBadge = 'bg-yellow-500';
        typeLabel = 'Evenement';
      }
      
      // Format tijd
      let timeHtml = '';
      if (event.all_day) {
        timeHtml = '<p class="text-sm text-gray-600 mb-2"><i class="ri-time-line"></i> Hele dag</p>';
      } else if (event.start_time) {
        timeHtml = `<p class="text-sm text-gray-600 mb-2"><i class="ri-time-line"></i> ${event.start_time.substring(0, 5)}</p>`;
      }
      
      return `
        <div class="border-l-4 border-l-gray-300 ${colorClass} rounded-lg p-4 border">
          <div class="flex items-start justify-between mb-2">
            <h3 class="text-lg font-bold">${event.title}</h3>
            <span class="${colorBadge} text-white text-xs font-semibold px-2 py-1 rounded">${typeLabel}</span>
          </div>
          ${timeHtml}
          ${event.description ? `<p class="text-sm mb-2">${event.description}</p>` : ''}
        </div>
      `;
    }).join('');
  }

  modal.classList.remove('hidden');
}

function closeDayEventsModal() {
  const modal = document.getElementById('day-events-modal');
  if (modal) {
    modal.classList.add('hidden');
  }
}

// Sluit modal bij klik buiten
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('day-events-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeDayEventsModal();
      }
    });
  }
});

