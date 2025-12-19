// Supabase-client initialiseren
const supabaseUrl = 'https://itsokquywlklwcrnkjlg.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0c29rcXV5d2xrbHdjcm5ramxnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0NTI2NDAsImV4cCI6MjA4MTAyODY0MH0.uG7Q1QSf7CwxQLWiM0Kw4trO-dH_-97SCRa4SjSyqJM';
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

const ADMIN_PASSWORD = 'admin'; // Simpel wachtwoord voor nu

// Globale variabelen voor modals
let currentMessage = null;
let currentMember = null;

// DOM-elementen (worden later geladen)
let loginContainer;
let dashboardContainer;
let loginForm;
let passwordInput;
let loginError;
let logoutButton;

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Zet DOM-elementen op na pagina load
    loginContainer = document.getElementById('login-container');
    dashboardContainer = document.getElementById('dashboard-container');
    loginForm = document.getElementById('login-form');
    passwordInput = document.getElementById('password');
    loginError = document.getElementById('login-error');
    logoutButton = document.getElementById('logout-button');
    
    checkAuth();
    loginForm.addEventListener('submit', handleLogin);
    logoutButton.addEventListener('click', handleLogout);
});

// --- Authenticatie ---
function checkAuth() {
    if (sessionStorage.getItem('isAdmin') === 'true') {
        showDashboard();
    } else {
        showLogin();
    }
}

function handleLogin(e) {
    e.preventDefault();
    loginError.textContent = ''; // Reset error message
    if (passwordInput.value === ADMIN_PASSWORD) {
        sessionStorage.setItem('isAdmin', 'true');
        showDashboard();
    } else {
        loginError.textContent = 'Ongeldig wachtwoord.';
    }
}

function handleLogout() {
    sessionStorage.removeItem('isAdmin');
    showLogin();
}

function showLogin() {
    loginContainer.classList.remove('hidden');
    dashboardContainer.classList.add('hidden');
}

function showDashboard() {
    loginContainer.classList.add('hidden');
    dashboardContainer.classList.remove('hidden');
    loadAllData();
}

// --- Data Laden ---
function loadAllData() {
    loadMessages();
    loadMemberships();
    loadSponsors();
    loadContributions();
    loadTrainingSchedules();
    loadAgenda();
}

// --- Contactberichten ---
async function loadMessages() {
    const messagesList = document.getElementById('messages-list');
    messagesList.innerHTML = '<p>Berichten laden...</p>';

    const { data, error } = await supabaseClient.from('messages').select('*').order('created_at', { ascending: false });

    if (error) {
        messagesList.innerHTML = '<p class="text-red-500">Kon berichten niet laden.</p>';
        console.error(error);
        return;
    }

    if (data.length === 0) {
        messagesList.innerHTML = '<p>Geen berichten gevonden.</p>';
        return;
    }

    messagesList.innerHTML = data.map(msg => `
        <div class="p-4 border rounded-md bg-gray-50 hover:bg-gray-100 transition-colors duration-200">
            <div class="flex justify-between items-start">
                <div class="flex-1 cursor-pointer" onclick="showMessageModal(${JSON.stringify(msg).replace(/"/g, '&quot;')})">
                    <h3 class="font-bold">${msg.name} <span class="font-normal text-gray-600">&lt;${msg.email}&gt;</span></h3>
                    <p class="mt-1 text-sm text-gray-500">Onderwerp: ${msg.subject}</p>
                    <p class="mt-2 text-gray-700 line-clamp-2">${msg.message}</p>
                    <p class="mt-2 text-xs text-blue-600 hover:underline">Klik om volledig bericht te lezen →</p>
                </div>
                <div class="flex gap-2 ml-4">
                    <button onclick="sendEmailDirectly(${JSON.stringify(msg).replace(/"/g, '&quot;')})" class="flex items-center justify-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-colors duration-200 w-32">
                        <i class="ri-mail-line"></i>E-mail
                    </button>
                    <button onclick="deleteMessage(${msg.id})" class="flex items-center justify-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors duration-200 w-32">
                        <i class="ri-delete-bin-line"></i>Verwijderen
                    </button>
                </div>
            </div>
            <span class="text-sm text-gray-500 block mt-2">${new Date(msg.created_at).toLocaleString('nl-NL')}</span>
        </div>
    `).join('');
}

// Modal voor berichten
function showMessageModal(msg) {
    currentMessage = msg;
    const modal = document.getElementById('message-modal');
    const content = document.getElementById('message-modal-content');
    
    content.innerHTML = `
        <h2 class="text-2xl font-bold text-gray-800 mb-4">Bericht van ${msg.name}</h2>
        <div class="space-y-4">
            <div>
                <label class="text-sm font-medium text-gray-600">Naam:</label>
                <p class="text-gray-800">${msg.name}</p>
            </div>
            <div>
                <label class="text-sm font-medium text-gray-600">E-mail:</label>
                <p class="text-gray-800"><a href="mailto:${msg.email}" class="text-blue-600 hover:underline">${msg.email}</a></p>
            </div>
            <div>
                <label class="text-sm font-medium text-gray-600">Onderwerp:</label>
                <p class="text-gray-800">${msg.subject}</p>
            </div>
            <div>
                <label class="text-sm font-medium text-gray-600">Datum:</label>
                <p class="text-gray-800">${new Date(msg.created_at).toLocaleString('nl-NL')}</p>
            </div>
            <div>
                <label class="text-sm font-medium text-gray-600">Bericht:</label>
                <p class="text-gray-800 bg-gray-50 p-4 rounded-md whitespace-pre-wrap">${msg.message}</p>
            </div>
        </div>
        <div class="flex gap-3 mt-6 pt-6 border-t">
            <button onclick="sendEmailWithMessage()" class="flex items-center justify-center gap-2 flex-1 px-5 py-3.5 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200 text-base">
                <i class="ri-mail-line"></i>E-mail versturen
            </button>
            <button onclick="deleteMessageFromModal(${msg.id})" class="flex items-center justify-center gap-2 flex-1 px-5 py-3.5 font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors duration-200 text-base">
                <i class="ri-delete-bin-line"></i>Verwijderen
            </button>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// Delete bericht functie
async function deleteMessage(messageId) {
    if (confirm('Weet je zeker dat je dit bericht wilt verwijderen?')) {
        const { error } = await supabaseClient.from('messages').delete().eq('id', messageId);
        if (error) {
            alert('Fout bij verwijderen: ' + error.message);
            console.error(error);
        } else {
            loadMessages();
        }
    }
}

// Delete bericht vanuit modal
async function deleteMessageFromModal(messageId) {
    if (confirm('Weet je zeker dat je dit bericht wilt verwijderen?')) {
        const { error } = await supabaseClient.from('messages').delete().eq('id', messageId);
        if (error) {
            alert('Fout bij verwijderen: ' + error.message);
            console.error(error);
        } else {
            closeMessageModal();
            loadMessages();
        }
    }
}

function closeMessageModal() {
    document.getElementById('message-modal').classList.add('hidden');
}

// --- Lidmaatschappen ---
async function loadMemberships() {
    const membershipsList = document.getElementById('memberships-list');
    membershipsList.innerHTML = '<p>Lidmaatschappen laden...</p>';

    const { data, error } = await supabaseClient.from('memberships').select('*').order('created_at', { ascending: false });

    if (error) {
        membershipsList.innerHTML = '<p class="text-red-500">Kon lidmaatschappen niet laden.</p>';
        console.error(error);
        return;
    }

    if (data.length === 0) {
        membershipsList.innerHTML = '<p>Geen lidmaatschap aanvragen gevonden.</p>';
        return;
    }

    membershipsList.innerHTML = data.map(member => `
        <div class="p-4 border rounded-md bg-gray-50 hover:bg-gray-100 transition-colors duration-200 cursor-pointer" onclick="showMembershipModal(${JSON.stringify(member).replace(/"/g, '&quot;')})">
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <h3 class="font-bold">${member.first_name} ${member.last_name} <span class="font-normal text-gray-600">&lt;${member.email}&gt;</span></h3>
                    <p class="mt-1 text-sm text-gray-500">Telefoonnummer: ${member.phone || 'Niet opgegeven'}</p>
                    <p class="mt-2 text-xs text-blue-600 hover:underline">Klik voor volledig overzicht →</p>
                </div>
                <div class="flex gap-2 ml-4" onclick="event.stopPropagation();">
                    <button onclick="sendEmailDirectlyMembership(${JSON.stringify(member).replace(/"/g, '&quot;')})" class="flex items-center justify-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-colors duration-200 w-32">
                        <i class="ri-mail-line"></i>Email
                    </button>
                    <button onclick="deleteMembership(${member.id})" class="flex items-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors duration-200">
                        <i class="ri-delete-bin-line"></i>Verwijderen
                    </button>
                </div>
            </div>
            <span class="text-sm text-gray-500 block mt-2">${new Date(member.created_at).toLocaleString('nl-NL')}</span>
        </div>
    `).join('');
}

// Delete lidmaatschap
async function deleteMembership(membershipId) {
    if (confirm('Weet je zeker dat je deze aanvraag wilt verwijderen?')) {
        const { error } = await supabaseClient.from('memberships').delete().eq('id', membershipId);
        if (error) {
            alert('Fout bij verwijderen: ' + error.message);
            console.error(error);
        } else {
            closeMembershipModal();
            loadMemberships();
        }
    }
}

// Modal voor lidmaatschappen
function showMembershipModal(member) {
    currentMember = member;
    const modal = document.getElementById('membership-modal');
    const content = document.getElementById('membership-modal-content');
    
    content.innerHTML = `
        <h2 class="text-2xl font-bold text-gray-800 mb-4">Lidmaatschappaanvraag van ${member.first_name} ${member.last_name}</h2>
        <div class="space-y-4">
            <div>
                <label class="text-sm font-medium text-gray-600">Voornaam:</label>
                <p class="text-gray-800">${member.first_name}</p>
            </div>
            <div>
                <label class="text-sm font-medium text-gray-600">Achternaam:</label>
                <p class="text-gray-800">${member.last_name}</p>
            </div>
            <div>
                <label class="text-sm font-medium text-gray-600">E-mail:</label>
                <p class="text-gray-800"><a href="mailto:${member.email}" class="text-blue-600 hover:underline">${member.email}</a></p>
            </div>
            <div>
                <label class="text-sm font-medium text-gray-600">Telefoonnummer:</label>
                <p class="text-gray-800">${member.phone || 'Niet opgegeven'}</p>
            </div>
            <div>
                <label class="text-sm font-medium text-gray-600">Aanvraagdatum:</label>
                <p class="text-gray-800">${new Date(member.created_at).toLocaleString('nl-NL')}</p>
            </div>
        </div>
        <div class="flex gap-3 mt-6 pt-6 border-t">
            <button onclick="sendEmailWithMembership()" class="flex items-center justify-center gap-2 flex-1 px-5 py-3.5 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200 text-base">
                <i class="ri-mail-line"></i>E-mail versturen
            </button>
            <button onclick="deleteMembershipFromModal(${member.id})" class="flex items-center justify-center gap-2 flex-1 px-5 py-3.5 font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors duration-200 text-base">
                <i class="ri-delete-bin-line"></i>Verwijderen
            </button>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// Delete lidmaatschap vanuit modal
async function deleteMembershipFromModal(membershipId) {
    if (confirm('Weet je zeker dat je deze aanvraag wilt verwijderen?')) {
        const { error } = await supabaseClient.from('memberships').delete().eq('id', membershipId);
        if (error) {
            alert('Fout bij verwijderen: ' + error.message);
            console.error(error);
        } else {
            closeMembershipModal();
            loadMemberships();
        }
    }
}

function closeMembershipModal() {
    document.getElementById('membership-modal').classList.add('hidden');
}

// Event listener voor modals sluiten
document.addEventListener('DOMContentLoaded', () => {
    const messageModalClose = document.getElementById('message-modal-close');
    const messageModal = document.getElementById('message-modal');
    
    if (messageModalClose) {
        messageModalClose.addEventListener('click', closeMessageModal);
    }
    
    if (messageModal) {
        messageModal.addEventListener('click', (e) => {
            if (e.target === messageModal) {
                closeMessageModal();
            }
        });
    }

    const membershipModalClose = document.getElementById('membership-modal-close');
    const membershipModal = document.getElementById('membership-modal');
    
    if (membershipModalClose) {
        membershipModalClose.addEventListener('click', closeMembershipModal);
    }
    
    if (membershipModal) {
        membershipModal.addEventListener('click', (e) => {
            if (e.target === membershipModal) {
                closeMembershipModal();
            }
        });
    }
});

// Email versturen direct zonder modal te openen
function sendEmailDirectly(msg) {
    currentMessage = msg;
    sendEmailWithMessage();
}

// Email versturen direct voor memberships zonder modal te openen
function sendEmailDirectlyMembership(member) {
    currentMember = member;
    sendEmailWithMembership();
}

// Email versturen met bericht details
function sendEmailWithMessage() {
    if (!currentMessage) {
        alert('Geen bericht geselecteerd');
        console.log('currentMessage is null');
        return;
    }
    
    const msg = currentMessage;
    console.log('Sending email for message:', msg);
    
    // Zorg ervoor dat newlines correct geëncodeerd worden
    let emailBody = `Bericht van ${msg.name}:%0A%0A----%0A%0A`;
    emailBody += `Naam: ${msg.name}%0A`;
    emailBody += `Email: ${msg.email}%0A`;
    emailBody += `Onderwerp: ${msg.subject}%0A`;
    emailBody += `Datum: ${new Date(msg.created_at).toLocaleString('nl-NL')}%0A%0A`;
    emailBody += `Bericht:%0A`;
    emailBody += msg.message.replace(/\n/g, '%0A');
    
    const subject = `Re: ${msg.subject}`;
    const mailtoLink = `mailto:${msg.email}?subject=${encodeURIComponent(subject)}&body=${emailBody}`;
    
    console.log('Mailto link:', mailtoLink);
    window.location.href = mailtoLink;
}

// Email versturen met lidmaatschap details
function sendEmailWithMembership() {
    if (!currentMember) {
        alert('Geen lidmaatschappaanvraag geselecteerd');
        console.log('currentMember is null');
        return;
    }
    
    const member = currentMember;
    console.log('Sending email for member:', member);
    
    let emailBody = `Lidmaatschappaanvraag van ${member.first_name} ${member.last_name}:\n\n----\n\n`;
    emailBody += `Voornaam: ${member.first_name}\n`;
    emailBody += `Achternaam: ${member.last_name}\n`;
    emailBody += `Email: ${member.email}\n`;
    emailBody += `Telefoonnummer: ${member.phone || 'Niet opgegeven'}\n`;
    emailBody += `Aanvraagdatum: ${new Date(member.created_at).toLocaleString('nl-NL')}`;
    
    const subject = 'Antwoord op uw lidmaatschappaanvraag';
    const mailtoLink = `mailto:${member.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
    
    console.log('Mailto link:', mailtoLink);
    window.location.href = mailtoLink;
}


// --- Sponsoren ---
const sponsorForm = document.getElementById('sponsor-form');
const sponsorFormTitle = document.getElementById('sponsor-form-title');
const cancelSponsorEditBtn = document.getElementById('cancel-sponsor-edit');

async function loadSponsors() {
    const sponsorsList = document.getElementById('sponsors-list');
    sponsorsList.innerHTML = '<p>Sponsoren laden...</p>';
    const { data, error } = await supabaseClient.from('sponsors').select('*');

    if (error) {
        sponsorsList.innerHTML = '<p class="text-red-500">Kon sponsoren niet laden.</p>';
        return;
    }

    sponsorsList.innerHTML = `
        <table class="w-full text-left">
            <thead>
                <tr>
                    <th class="p-2 border-b ">Logo</th>
                    <th class="p-2 border-b">Naam</th>
                    <th class="p-2 border-b">Acties</th>
                </tr>
            </thead>
            <tbody>
                ${data.map(s => `
                    <tr>
                        <td class="p-2 border-b"><img src="${s.logo_url}" alt="${s.name}" class="h-10"></td>
                        <td class="p-2 border-b">${s.name}</td>
                        <td class="p-2 border-b flex gap-2">
                            <button onclick="editSponsor('${s.id}', '${s.name}', '${s.logo_url}', '${s.url}')" class="flex items-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-colors duration-200"><i class="ri-edit-line"></i>Bewerken</button>
                            <button onclick="deleteSponsor('${s.id}')" class="flex items-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors duration-200"><i class="ri-delete-bin-line"></i>Verwijderen</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

sponsorForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('sponsor-id').value;
    const name = document.getElementById('sponsor-name').value;
    const logo_url = document.getElementById('sponsor-logo').value;
    const url = document.getElementById('sponsor-url').value;

    let result;
    if (id) { // Update
        result = await supabaseClient.from('sponsors').update({ name, logo_url, url }).eq('id', id);
    } else { // Insert
        result = await supabaseClient.from('sponsors').insert([{ name, logo_url, url }]);
    }

    if (result.error) {
        alert('Fout bij opslaan: ' + result.error.message);
    } else {
        resetSponsorForm();
        loadSponsors();
    }
});

function editSponsor(id, name, logoUrl, websiteUrl) {
    sponsorFormTitle.textContent = 'Sponsor Bewerken';
    document.getElementById('sponsor-id').value = id;
    document.getElementById('sponsor-name').value = name;
    document.getElementById('sponsor-logo').value = logoUrl;
    document.getElementById('sponsor-url').value = websiteUrl;
}

async function deleteSponsor(id) {
    if (confirm('Weet je zeker dat je deze sponsor wilt verwijderen?')) {
        const { error } = await supabaseClient.from('sponsors').delete().eq('id', id);
        if (error) {
            alert('Fout bij verwijderen: ' + error.message);
        } else {
            loadSponsors();
        }
    }
}

cancelSponsorEditBtn.addEventListener('click', resetSponsorForm);

function resetSponsorForm() {
    sponsorFormTitle.textContent = 'Sponsor Toevoegen';
    sponsorForm.reset();
    document.getElementById('sponsor-id').value = '';
}


// --- Contributies ---
const contributionForm = document.getElementById('contribution-form');
const contributionFormTitle = document.getElementById('contribution-form-title');
const cancelContributionEditBtn = document.getElementById('cancel-contribution-edit');

async function loadContributions() {
    const contributionsList = document.getElementById('contributions-list');
    contributionsList.innerHTML = '<p>Contributies laden...</p>';
    const { data, error } = await supabaseClient.from('contributions').select('*');

    if (error) {
        contributionsList.innerHTML = '<p class="text-red-500">Kon contributies niet laden.</p>';
        return;
    }

    contributionsList.innerHTML = `
        <table class="w-full text-left">
            <thead>
                <tr>
                    <th class="p-2 border-b">Naam</th>
                    <th class="p-2 border-b">Leeftijdsgroep</th>
                    <th class="p-2 border-b">Prijs</th>
                    <th class="p-2 border-b">Beschrijving</th>
                    <th class="p-2 border-b">Acties</th>
                </tr>
            </thead>
            <tbody>
                ${data.map(c => `
                    <tr>
                        <td class="p-2 border-b">${c.name}</td>
                        <td class="p-2 border-b">${c.age_group || '-'}</td>
                        <td class="p-2 border-b">€ ${parseFloat(c.price).toFixed(2)}</td>
                        <td class="p-2 border-b text-sm text-gray-600">${c.description || '-'}</td>
                        <td class="p-2 border-b flex gap-2">
                            <button onclick="editContribution('${c.id}', '${c.name.replace(/'/g, "\\'")}', '${c.description ? c.description.replace(/'/g, "\\'") : ''}', '${c.price}', '${c.age_group || ''}')" class="flex items-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-colors duration-200"><i class="ri-edit-line"></i>Bewerken</button>
                            <button onclick="deleteContribution('${c.id}')" class="flex items-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors duration-200"><i class="ri-delete-bin-line"></i>Verwijderen</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

contributionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('contribution-id').value;
    const name = document.getElementById('contribution-name').value;
    const description = document.getElementById('contribution-description').value;
    const price = parseFloat(document.getElementById('contribution-price').value);
    const age_group = document.getElementById('contribution-age-group').value;

    let result;
    if (id) { // Update
        result = await supabaseClient.from('contributions').update({ name, description, price, age_group }).eq('id', id);
    } else { // Insert
        result = await supabaseClient.from('contributions').insert([{ name, description, price, age_group }]);
    }

    if (result.error) {
        alert('Fout bij opslaan: ' + result.error.message);
    } else {
        resetContributionForm();
        loadContributions();
    }
});

function editContribution(id, name, description, price, ageGroup) {
    contributionFormTitle.textContent = 'Contributie Bewerken';
    document.getElementById('contribution-id').value = id;
    document.getElementById('contribution-name').value = name;
    document.getElementById('contribution-description').value = description;
    document.getElementById('contribution-price').value = price;
    document.getElementById('contribution-age-group').value = ageGroup;
}

async function deleteContribution(id) {
    if (confirm('Weet je zeker dat je deze contributie wilt verwijderen?')) {
        const { error } = await supabaseClient.from('contributions').delete().eq('id', id);
        if (error) {
            alert('Fout bij verwijderen: ' + error.message);
        } else {
            loadContributions();
        }
    }
}

cancelContributionEditBtn.addEventListener('click', resetContributionForm);

function resetContributionForm() {
    contributionFormTitle.textContent = 'Contributie Toevoegen';
    contributionForm.reset();
    document.getElementById('contribution-id').value = '';
}


// --- Trainingsschema's ---
const trainingForm = document.getElementById('training-form');
const cancelTrainingEditBtn = document.getElementById('cancel-training-edit');

async function loadTrainingSchedules() {
    const trainingList = document.getElementById('training-schedule-list');
    trainingList.innerHTML = '<p>Trainingsschema\'s laden...</p>';
    const { data, error } = await supabaseClient.from('training_schedule').select('*').order('day_order', { ascending: true });

    if (error) {
        console.error('Error loading training schedules:', error);
        trainingList.innerHTML = '<p class="text-red-500">Kon trainingsschema\'s niet laden: ' + error.message + '</p>';
        return;
    }

    if (!data || data.length === 0) {
        trainingList.innerHTML = '<p class="text-gray-600">Geen trainingsschema\'s gevonden. <a href="#" onclick="event.preventDefault(); addSampleTraining()" class="text-blue-600 underline">Voeg eerste training toe</a></p>';
        return;
    }

    const dayOrder = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'];
    const sortedData = data.sort((a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));

    trainingList.innerHTML = `
        <table class="w-full text-left">
            <thead>
                <tr>
                    <th class="p-2 border-b">Dag</th>
                    <th class="p-2 border-b">Naam</th>
                    <th class="p-2 border-b">Tijd</th>
                    <th class="p-2 border-b">Locatie</th>
                    <th class="p-2 border-b">Acties</th>
                </tr>
            </thead>
            <tbody>
                ${sortedData.map(training => `
                    <tr class="hover:bg-gray-50">
                        <td class="p-2 border-b">${training.day}</td>
                        <td class="p-2 border-b">${training.name}</td>
                        <td class="p-2 border-b">${training.start_time} - ${training.end_time}</td>
                        <td class="p-2 border-b">${training.location || '-'}</td>
                        <td class="p-2 border-b flex gap-2">
                            <button onclick="editTraining('${training.id}', '${training.day}', '${training.name.replace(/'/g, "\\'")}', '${training.start_time}', '${training.end_time}', '${training.location || ''}', \`${training.notes || ''}\`)" class="flex items-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-colors duration-200"><i class="ri-edit-line"></i>Bewerken</button>
                            <button onclick="deleteTraining('${training.id}')" class="flex items-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors duration-200"><i class="ri-delete-bin-line"></i>Verwijderen</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function saveTraining(e) {
    e.preventDefault();
    const id = document.getElementById('training-id').value;
    const trainingData = {
        day: document.getElementById('training-day').value,
        name: document.getElementById('training-name').value,
        start_time: document.getElementById('training-start-time').value,
        end_time: document.getElementById('training-end-time').value,
        location: document.getElementById('training-location').value,
        notes: document.getElementById('training-notes').value,
        day_order: ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'].indexOf(document.getElementById('training-day').value)
    };

    let result;
    if (id) {
        result = await supabaseClient.from('training_schedule').update(trainingData).eq('id', id);
    } else {
        result = await supabaseClient.from('training_schedule').insert([trainingData]);
    }

    if (result.error) {
        alert('Fout bij opslaan: ' + result.error.message);
        console.error(result.error);
    } else {
        resetTrainingForm();
        loadTrainingSchedules();
    }
}

function editTraining(id, day, name, startTime, endTime, location, notes) {
    document.getElementById('training-id').value = id;
    document.getElementById('training-day').value = day;
    document.getElementById('training-name').value = name;
    document.getElementById('training-start-time').value = startTime;
    document.getElementById('training-end-time').value = endTime;
    document.getElementById('training-location').value = location;
    document.getElementById('training-notes').value = notes;
}

async function deleteTraining(id) {
    if (confirm('Weet je zeker dat je dit trainingsschema wilt verwijderen?')) {
        const { error } = await supabaseClient.from('training_schedule').delete().eq('id', id);
        if (error) {
            alert('Fout bij verwijderen: ' + error.message);
            console.error(error);
        } else {
            loadTrainingSchedules();
        }
    }
}

function resetTrainingForm() {
    trainingForm.reset();
    document.getElementById('training-id').value = '';
}

trainingForm.addEventListener('submit', saveTraining);
cancelTrainingEditBtn.addEventListener('click', resetTrainingForm);

async function addSampleTraining() {
    const sampleData = {
        day: 'Maandag',
        name: 'Beginner Training',
        start_time: '19:00',
        end_time: '20:30',
        location: 'Zaal A',
        notes: 'Voor beginners',
        day_order: 0
    };
    
    const { error } = await supabaseClient.from('training_schedule').insert([sampleData]);
    if (error) {
        console.error('Error adding sample training:', error);
        alert('Fout bij toevoegen: ' + error.message);
    } else {
        loadTrainingSchedules();
    }
}

// --- Agenda ---
const eventForm = document.getElementById('event-form');
const eventFormTitle = document.getElementById('event-form-title');
const cancelEventEditBtn = document.getElementById('cancel-event-edit');

async function loadAgenda() {
    const agendaList = document.getElementById('agenda-list');
    agendaList.innerHTML = '<p>Agenda laden...</p>';
    const { data, error } = await supabaseClient.from('events').select('*').order('date', { ascending: true });

    if (error) {
        agendaList.innerHTML = '<p class="text-red-500">Kon agenda niet laden.</p>';
        return;
    }

    // Sorteer JavaScript-side op date en start_time
    if (data) {
        data.sort((a, b) => {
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

    agendaList.innerHTML = `
        <table class="w-full text-left">
            <thead>
                <tr>
                    <th class="p-2 border-b">Datum</th>
                    <th class="p-2 border-b">Tijd</th>
                    <th class="p-2 border-b">Titel</th>
                    <th class="p-2 border-b">Type</th>
                    <th class="p-2 border-b">Acties</th>
                    <th class="p-2 border-b">Beschrijving</th>
                </tr>
            </thead>
            <tbody id="events-tbody">
                ${data.map(e => {
                    let timeDisplay = '';
                    if (e.all_day) {
                        timeDisplay = 'Hele dag';
                    } else if (e.start_time) {
                        timeDisplay = e.start_time;
                    } else {
                        timeDisplay = '-';
                    }
                    
                    return `
                    <tr class="hover:bg-gray-50">
                        <td class="p-2 border-b">${new Date(e.date).toLocaleDateString('nl-NL')}</td>
                        <td class="p-2 border-b">${timeDisplay}</td>
                        <td class="p-2 border-b">${e.title}</td>
                        <td class="p-2 border-b">${e.type}</td>
                        <td class="p-2 border-b flex gap-2">
                            <button onclick="editEvent('${e.id}', '${e.title.replace(/'/g, "\\'")}', '${e.date}', '${e.type}', \`${e.description || ''}\`, ${e.all_day || false}, '${e.start_time || ''}')" class="flex items-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-colors duration-200"><i class="ri-edit-line"></i>Bewerken</button>
                            <button onclick="deleteEvent('${e.id}')" class="flex items-center gap-1 px-4 py-2.5 text-base font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors duration-200"><i class="ri-delete-bin-line"></i>Verwijderen</button>
                        </td>
                        <td class="p-2 border-b text-sm text-gray-600">${e.description || '-'}</td>
                    </tr>
                `;
                }).join('')}
            </tbody>
        </table>
    `;
    
    // Initialiseer drag and drop
    initEventDragAndDrop();
}

eventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('event-id').value;
    const title = document.getElementById('event-title').value;
    const date = document.getElementById('event-date').value;
    const type = document.getElementById('event-type').value;
    const description = document.getElementById('event-description').value;
    const all_day = document.getElementById('event-all-day').checked;
    const start_time = document.getElementById('event-start-time').value;

    const eventData = { 
        title, 
        date, 
        type, 
        description, 
        all_day,
        start_time: all_day ? null : start_time
    };

    let result;
    if (id) { // Update
        result = await supabaseClient.from('events').update(eventData).eq('id', id);
    } else { // Insert
        result = await supabaseClient.from('events').insert([eventData]);
    }

    if (result.error) {
        alert('Fout bij opslaan: ' + result.error.message);
    } else {
        resetEventForm();
        loadAgenda();
    }
});

function editEvent(id, title, date, type, description, allDay, startTime) {
    eventFormTitle.textContent = 'Evenement Bewerken';
    document.getElementById('event-id').value = id;
    document.getElementById('event-title').value = title;
    document.getElementById('event-date').value = date;
    document.getElementById('event-type').value = type;
    document.getElementById('event-description').value = description;
    document.getElementById('event-all-day').checked = allDay || false;
    document.getElementById('event-start-time').value = startTime || '';
    toggleTimeFields();
}

async function deleteEvent(id) {
    if (confirm('Weet je zeker dat je dit evenement wilt verwijderen?')) {
        const { error } = await supabaseClient.from('events').delete().eq('id', id);
        if (error) {
            alert('Fout bij verwijderen: ' + error.message);
        } else {
            loadAgenda();
        }
    }
}

cancelEventEditBtn.addEventListener('click', resetEventForm);

function resetEventForm() {
    eventFormTitle.textContent = 'Evenement Toevoegen';
    eventForm.reset();
    document.getElementById('event-id').value = '';
    document.getElementById('event-all-day').checked = false;
    toggleTimeFields();
}

// Toggle tijd velden gebaseerd op "hele dag" checkbox
function toggleTimeFields() {
    const allDayCheckbox = document.getElementById('event-all-day');
    const timeFields = document.getElementById('time-fields');
    
    if (allDayCheckbox.checked) {
        timeFields.style.display = 'none';
        document.getElementById('event-start-time').value = '';
    } else {
        timeFields.style.display = 'block';
    }
}

// Event listener voor checkbox
document.getElementById('event-all-day').addEventListener('change', toggleTimeFields);
