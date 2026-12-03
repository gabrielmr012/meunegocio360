import { useEffect, useRef, useState } from 'react';
import { Container, Dropdown, Nav, Navbar } from 'react-bootstrap';
import { NavLink, useLocation, useNavigate } from 'react-router';
import { getNavigationItems } from '../../../app/navigation.js';
import { useAuth } from '../../auth/index.js';
import { useEmpresa } from '../hooks/EmpresaContext.jsx';
import { ACCESS_PROFILES } from '../../../shared/lib/accessProfiles.js';
import AppFooter from '../../../shared/ui/AppFooter.jsx';
import logoBranca from '../../../assets/logo_meunegocio360_v1_branca.png';

export default function AppLayout({ children }) {
  const { usuario, logout } = useAuth();
  const { empresa, status } = useEmpresa();
  const location = useLocation();
  const navigate = useNavigate();
  const navbarRef = useRef(null);
  const toggleRef = useRef(null);
  const previousPathname = useRef(location.pathname);
  const [expanded, setExpanded] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const empresaAtiva = status === 'ativa' && Boolean(empresa?.ativa);
  const nomeEmpresa =
    empresa?.nomeFantasia?.trim() || empresa?.razaoSocial || 'Empresa não cadastrada';
  const perfil = usuario?.perfil;
  const menuItems = getNavigationItems(perfil, empresaAtiva);
  const profileLabel = ACCESS_PROFILES[perfil] || perfil || '';
  const firstName = usuario?.nome?.trim().split(/\s+/)[0] || 'Usuário';

  const closeMenu = () => setExpanded(false);

  useEffect(() => {
    if (previousPathname.current !== location.pathname) {
      previousPathname.current = location.pathname;
      setExpanded(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
      document.getElementById('conteudo-principal')?.focus();
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!expanded) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setExpanded(false);
        toggleRef.current?.focus();
      }
    };
    const handleOutside = (event) => {
      if (navbarRef.current && !navbarRef.current.contains(event.target)) {
        setExpanded(false);
      }
    };
    const handleResize = () => {
      if (window.matchMedia('(min-width: 992px)').matches) {
        setExpanded(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('resize', handleResize);
    };
  }, [expanded]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    await logout();
    navigate('/login', { replace: true });
  };

  const renderNavItems = (mobile = false) =>
    menuItems.map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === '/'}
        className={({ isActive }) =>
          `nav-link app-nav-link${mobile ? ' app-nav-link-mobile' : ''}${isActive ? ' active' : ''}`
        }
        onClick={closeMenu}
      >
        {item.label}
      </NavLink>
    ));

  const accountDetails = (
    <>
      {usuario?.nome && <div className="fw-semibold">{usuario.nome}</div>}
      {profileLabel && <div>{profileLabel}</div>}
      {empresaAtiva && <div>{nomeEmpresa}</div>}
    </>
  );

  return (
    <div className="min-vh-100 d-flex flex-column app-shell">
      <a className="skip-link visually-hidden-focusable" href="#conteudo-principal">
        Ir para o conteúdo principal
      </a>

      <header>
        <Navbar
          ref={navbarRef}
          expand="lg"
          bg="primary"
          variant="light"
          expanded={expanded}
          onToggle={setExpanded}
          className="app-navbar"
        >
          <Container fluid="lg" className="position-relative">
            <Navbar.Toggle
              ref={toggleRef}
              aria-controls="menu-principal"
              aria-label={expanded ? 'Fechar menu' : 'Abrir menu'}
              className="app-navbar-toggler d-lg-none"
            />

            <Navbar.Brand
              id="app-brand-desktop"
              as={NavLink}
              to="/"
              className="app-brand-desktop me-4"
              aria-label="MeuNegocio360 — início"
              onClick={closeMenu}
            >
              <img
                src={logoBranca}
                alt=""
                width="216"
                height="76"
                className="app-brand-image"
              />
            </Navbar.Brand>

            <Navbar.Brand
              id="app-brand-mobile"
              as={NavLink}
              to="/"
              className="app-brand-mobile"
              aria-label="MeuNegocio360 — início"
              onClick={closeMenu}
            >
              <img
                src={logoBranca}
                alt=""
                width="168"
                height="76"
                className="app-brand-image"
              />
            </Navbar.Brand>

            <span className="app-navbar-search d-lg-none" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24">
                <circle
                  cx="11"
                  cy="11"
                  r="7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M16.5 16.5 21 21"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            </span>

            <Navbar.Collapse id="menu-principal">
              <nav
                aria-label="Navegação principal"
                className="d-lg-flex align-items-lg-center w-100"
              >
                <Nav className="me-lg-auto app-menu">{renderNavItems(false)}</Nav>

                {empresaAtiva && (
                  <span
                    className="app-company-name d-none d-lg-inline text-dark"
                    title={nomeEmpresa}
                  >
                    {nomeEmpresa}
                  </span>
                )}

                <div className="d-none d-lg-block">
                  <Dropdown align="end">
                    <Dropdown.Toggle
                      variant="outline-dark"
                      id="menu-conta"
                      aria-label={`Menu da conta de ${usuario?.nome || 'Usuário'}`}
                      className="app-account-toggle"
                    >
                      {firstName}
                    </Dropdown.Toggle>
                    <Dropdown.Menu className="app-account-menu">
                      <div className="px-3 py-2">{accountDetails}</div>
                      <Dropdown.Divider />
                      <Dropdown.Item
                        as="button"
                        type="button"
                        className="app-logout"
                        onClick={handleLogout}
                        disabled={loggingOut}
                      >
                        {loggingOut ? 'Saindo...' : 'Sair'}
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                </div>

                <div className="d-lg-none app-mobile-account">
                  <hr />
                  <div className="mb-3">{accountDetails}</div>
                  <button
                    type="button"
                    className="btn btn-outline-dark w-100 app-logout"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    {loggingOut ? 'Saindo...' : 'Sair'}
                  </button>
                </div>
              </nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>
      </header>

      <main id="conteudo-principal" tabIndex="-1" className="flex-grow-1">
        {children}
      </main>

      <AppFooter brandLinkId="app-brand-desktop" />
    </div>
  );
}
