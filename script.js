// GLOBAL STATE
const state = {
  currentUser: {
    id: "u1",
    name: "You"
  },
  teams: []
};

// DOM
const teamList = document.getElementById("teamList");
const createTeamBtn = document.getElementById("createTeamBtn");
const teamNameInput = document.getElementById("teamNameInput");
const playerCountEl = document.getElementById("playerCount");

// CREATE TEAM
createTeamBtn.onclick = () => {
  const teamName = teamNameInput.value.trim();
  if (!teamName) return;
  if (isUserInAnyTeam()) return;

  state.teams.push({
    id: Date.now().toString(),
    name: teamName,
    leaderId: state.currentUser.id,
    members: [{ ...state.currentUser }]
  });

  teamNameInput.value = "";
  render();
};

// JOIN TEAM
function joinTeam(teamId) {
  if (isUserInAnyTeam()) return;

  const team = state.teams.find(t => t.id === teamId);
  if (!team || team.members.length >= 4) return;

  team.members.push({ ...state.currentUser });
  render();
}

// LEAVE TEAM
function leaveTeam(teamId) {
  const team = state.teams.find(t => t.id === teamId);
  if (!team) return;

  team.members = team.members.filter(
    m => m.id !== state.currentUser.id
  );

  // If leader leaves → delete team
  if (team.leaderId === state.currentUser.id) {
    state.teams = state.teams.filter(t => t.id !== teamId);
  }

  render();
}

// DELETE TEAM
function deleteTeam(teamId) {
  state.teams = state.teams.filter(t => t.id !== teamId);
  render();
}

// HELPERS
function isUserInAnyTeam() {
  return state.teams.some(team =>
    team.members.some(m => m.id === state.currentUser.id)
  );
}

// RENDER
function render() {
  teamList.innerHTML = "";
  let totalPlayers = 0;

  state.teams.forEach(team => {
    totalPlayers += team.members.length;

    const teamDiv = document.createElement("div");
    teamDiv.className = "team";

    teamDiv.innerHTML = `
      <div class="team-header">
        <span>${team.name}</span>
        <span>${team.members.length}/4</span>
      </div>
      <div class="members">
        ${team.members.map(m =>
          `<div class="member ${
            m.id === team.leaderId ? "leader" : ""
          }">
            ${m.name}${m.id === team.leaderId ? " (Leader)" : ""}
          </div>`
        ).join("")}
      </div>
      <div class="team-actions"></div>
    `;

    const actions = teamDiv.querySelector(".team-actions");
    const isMember = team.members.some(m => m.id === state.currentUser.id);

    if (!isMember && team.members.length < 4) {
      const joinBtn = document.createElement("button");
      joinBtn.textContent = "Join";
      joinBtn.className = "join";
      joinBtn.onclick = () => joinTeam(team.id);
      actions.appendChild(joinBtn);
    }

    if (isMember) {
      const leaveBtn = document.createElement("button");
      leaveBtn.textContent = "Leave";
      leaveBtn.className = "leave";
      leaveBtn.onclick = () => leaveTeam(team.id);
      actions.appendChild(leaveBtn);
    }

    if (team.leaderId === state.currentUser.id) {
      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "delete";
      deleteBtn.onclick = () => deleteTeam(team.id);
      actions.appendChild(deleteBtn);
    }

    teamList.appendChild(teamDiv);
  });

  playerCountEl.textContent = `${totalPlayers}/∞`;
}

// INITIAL
render();
