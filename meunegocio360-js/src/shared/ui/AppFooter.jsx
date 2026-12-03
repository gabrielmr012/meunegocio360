import { Container, Row, Col } from 'react-bootstrap';

export default function AppFooter({ brandLinkId = 'app-brand-desktop' }) {
  const year = new Date().getFullYear();

  const backToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    window.requestAnimationFrame(() => {
      const desktop = document.getElementById(brandLinkId);
      const mobile = document.getElementById('app-brand-mobile');
      const brand =
        desktop && window.getComputedStyle(desktop).display !== 'none' ? desktop : mobile;
      brand?.focus();
    });
  };

  return (
    <footer className="bg-footer text-body-secondary py-3 app-footer">
      <Container>
        <Row className="align-items-center gy-2 text-center text-md-start">
          <Col xs={12} md>
            <div className="fw-semibold text-body">MeuNegocio360</div>
            <div>Gestão simples para o seu negócio.</div>
          </Col>
          <Col xs={12} md="auto" className="text-md-end">
            <div>© {year} MeuNegocio360</div>
            <button
              type="button"
              className="btn btn-link p-0 app-back-to-top"
              onClick={backToTop}
            >
              Voltar ao topo
            </button>
          </Col>
        </Row>
      </Container>
    </footer>
  );
}
