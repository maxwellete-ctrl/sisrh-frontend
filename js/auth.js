// js/auth.js
// Autenticação + PAPÉIS (com detecção inteligente) + utilidades UI

function getAuthBasic() { return localStorage.getItem("authBasic"); }
function logout() {
  localStorage.removeItem("authBasic");
  localStorage.removeItem("authUser");
  // opcional: papel salvo manualmente
  localStorage.removeItem("userRole");
  window.location.href = "Login.HTML";
}
function usernameFromBasic(authBasic) {
  try {
    const b64 = (authBasic || "").split(" ")[1] || "";
    const decoded = atob(b64); // "user:pass"
    return decoded.split(":")[0] || null;
  } catch { return null; }
}

/** Mapeia heurísticas de nome de usuário -> papel */
function resolveRoleFromUsername(username) {
  const u = (username || "").toLowerCase().trim();
  if (!u) return "funcionario";

  // gerente: aceita admin/adm/gerente/gestor/manager etc
  if (/(^|[^a-z])(admin|adm|gerent|gestor|manager)([^a-z]|$)/.test(u)) return "gerente";

  // rh: aceita "rh", "recursos_humanos", "humanos"
  if (/(^|[^a-z])(rh|recursos.?humanos|humanos)([^a-z]|$)/.test(u)) return "rh";

  // supervisor: aceita "super", "supervisor"
  if (/(^|[^a-z])(super|supervisor)([^a-z]|$)/.test(u)) return "supervisor";

  // funcionário (padrão)
  return "funcionario";
}

/** Papel atual do usuário */
function getUserRole() {
  // Se você quiser forçar manualmente o papel, salve em localStorage:
  // localStorage.setItem('userRole', 'gerente'|'rh'|'supervisor'|'funcionario')
  const forced = localStorage.getItem("userRole");
  if (forced) return forced.toLowerCase();

  const user = (usernameFromBasic(getAuthBasic()) || "").toLowerCase();
  const role = resolveRoleFromUsername(user);
  return role;
}

// ==== REGRAS PEDIDAS ====
// gerente  -> tudo
// rh       -> tudo
// supervisor -> ver + atualizar (sem excluir)
// funcionario -> só ver
function canView()   { return !!getAuthBasic(); }
function canUpdate() { return ["gerente","rh","supervisor"].includes(getUserRole()); }
function canDelete() { return ["gerente","rh"].includes(getUserRole()); }
function canCreate() { return ["gerente","rh"].includes(getUserRole()); } // se quiser usar no Cadastro

// Expor global
window.getUserRole = getUserRole;
window.canView     = canView;
window.canUpdate   = canUpdate;
window.canDelete   = canDelete;
window.canCreate   = canCreate;

// (opcional) debug rápido no console:
// console.log("[auth] user:", usernameFromBasic(getAuthBasic()), "role:", getUserRole());

document.addEventListener("DOMContentLoaded", () => {
  // ativa botão Sair
  const btn = document.getElementById("btnSair");
  if (btn) btn.addEventListener("click", (e) => { e.preventDefault(); logout(); });

  // mostra usuário logado se existir o placeholder
  const holder = document.getElementById("usuarioLogado");
  if (holder) {
    const u = usernameFromBasic(getAuthBasic());
    if (u) holder.textContent = u;
  }
});
