import { useEffect, useRef, useState } from 'react';

const projects = [
  {
    title: 'BRED Business Receipt Encoding and Documentation System',
    type: 'Java project',
    description: 'Enter sample details and generate an on-page receipt summary.',
    repository:
      'https://github.com/Clarkisbred/BRED-Business-Receipt-Encoding-and-Documentation-System-System',
    preview: 'receipt',
  },
  {
    title: 'EnrollmentSystem',
    type: 'Java project',
    description: 'Fill in a sample student and program to preview an enrollment summary.',
    repository: 'https://github.com/Clarkisbred/EnrollmentSystem',
    preview: 'enrollment',
  },
  {
    title: 'Store',
    type: 'Java project',
    description: 'Search a small sample catalog and build a local cart.',
    repository: 'https://github.com/Clarkisbred/Store',
    preview: 'store',
  },
  {
    title: 'Clarkisbred.github.io',
    type: 'Portfolio website',
    description: 'Open the live portfolio site in a new tab.',
    repository: 'https://github.com/Clarkisbred/Clarkisbred.github.io',
    website: 'https://clarkisbred.github.io/',
  },
  {
    title: 'breduck.github.io',
    type: 'Portfolio website',
    description: 'Open the live portfolio site in a new tab.',
    repository: 'https://github.com/Clarkisbred/breduck.github.io',
    website: 'https://breduck.github.io/',
  },
];

function ProjectShowcase() {
  const [selectedProject, setSelectedProject] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedProject && !dialog.open) dialog.showModal();
    if (!selectedProject && dialog.open) dialog.close();
  }, [selectedProject]);

  return (
    <section
      id="projects"
      className="projects-section"
      aria-labelledby="projects-title"
    >
      <div className="projects-content">
        <p className="section-label">Selected work</p>
        <h2 className="section-title" id="projects-title">
          Projects.
        </h2>
        <p className="projects-intro">
          Browse the repositories or try a quick, interactive preview of the Java
          projects.
        </p>
        <p className="projects-disclaimer">
          Previews use sample data in your browser only. They are not the original
          Java applications, do not connect to a database, and do not save or send
          what you enter.
        </p>

        <div className="projects-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.title}>
              <div className="project-topline">
                <span className="project-type">{project.type}</span>
                <span className="project-kind">
                  {project.preview ? 'Local preview' : 'Live site'}
                </span>
              </div>
              <h3 className="project-title">{project.title}</h3>
              <p className="project-description">{project.description}</p>
              <div className="project-actions">
                {project.preview ? (
                  <button
                    className="project-action project-action-primary"
                    type="button"
                    onClick={() => setSelectedProject(project)}
                  >
                    Try preview
                  </button>
                ) : (
                  <a
                    className="project-action project-action-primary"
                    href={project.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open website <span aria-hidden="true">↗</span>
                  </a>
                )}
                <a
                  className="project-action project-action-secondary"
                  href={project.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Source code <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>

      <dialog
        className="project-preview-dialog"
        ref={dialogRef}
        aria-labelledby="project-preview-title"
        aria-describedby="project-preview-note"
        onClose={() => setSelectedProject(null)}
        onCancel={(event) => {
          event.preventDefault();
          dialogRef.current.close();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            dialogRef.current.close();
          }
        }}
      >
        {selectedProject && (
          <div className="project-preview-shell">
            <header className="project-preview-header">
              <div>
                <p className="project-type">Browser-only sample</p>
                <h2 className="project-preview-title" id="project-preview-title">
                  {selectedProject.title}
                </h2>
              </div>
              <button
                className="project-preview-close"
                type="button"
                aria-label="Close project preview"
                onClick={() => dialogRef.current.close()}
              >
                ×
              </button>
            </header>
            <p className="project-demo-note" id="project-preview-note">
              This is a lightweight mock preview. Your entries stay on this page
              and are cleared when you close it.
            </p>
            {selectedProject.preview === 'receipt' && <ReceiptDemo />}
            {selectedProject.preview === 'enrollment' && <EnrollmentDemo />}
            {selectedProject.preview === 'store' && <StoreDemo />}
          </div>
        )}
      </dialog>
    </section>
  );
}

function ReceiptDemo() {
  const [receipt, setReceipt] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const quantity = Number(form.get('quantity'));
    const unitPrice = Number(form.get('unitPrice'));
    setReceipt({
      business: form.get('business'),
      customer: form.get('customer'),
      item: form.get('item'),
      quantity,
      unitPrice,
      total: quantity * unitPrice,
    });
  }

  return (
    <form className="project-demo-form" onSubmit={handleSubmit}>
      <label>
        Business name
        <input name="business" type="text" required maxLength={60} />
      </label>
      <label>
        Customer name
        <input name="customer" type="text" required maxLength={60} />
      </label>
      <label>
        Item or service
        <input name="item" type="text" required maxLength={80} />
      </label>
      <div className="project-demo-row">
        <label>
          Quantity
          <input name="quantity" type="number" min="1" step="1" defaultValue="1" required />
        </label>
        <label>
          Unit price
          <input name="unitPrice" type="number" min="0" step="0.01" required />
        </label>
      </div>
      <button className="project-action project-action-primary" type="submit">
        Create receipt preview
      </button>
      {receipt && (
        <div className="project-demo-result" role="status">
          <strong>{receipt.business}</strong>
          <span>Customer: {receipt.customer}</span>
          <span>
            {receipt.item} · {receipt.quantity} × {receipt.unitPrice.toFixed(2)}
          </span>
          <strong>Total: {receipt.total.toFixed(2)}</strong>
        </div>
      )}
    </form>
  );
}

function EnrollmentDemo() {
  const [enrollment, setEnrollment] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setEnrollment({
      student: form.get('student'),
      program: form.get('program'),
      term: form.get('term'),
    });
  }

  return (
    <form className="project-demo-form" onSubmit={handleSubmit}>
      <label>
        Student name
        <input name="student" type="text" required maxLength={80} />
      </label>
      <label>
        Program
        <select name="program" defaultValue="Computer Science">
          <option>Computer Science</option>
          <option>Information Technology</option>
          <option>Business Administration</option>
        </select>
      </label>
      <label>
        Term
        <select name="term" defaultValue="First semester">
          <option>First semester</option>
          <option>Second semester</option>
          <option>Summer term</option>
        </select>
      </label>
      <button className="project-action project-action-primary" type="submit">
        Preview enrollment
      </button>
      {enrollment && (
        <div className="project-demo-result" role="status">
          <strong>Enrollment preview</strong>
          <span>Student: {enrollment.student}</span>
          <span>Program: {enrollment.program}</span>
          <span>Term: {enrollment.term}</span>
        </div>
      )}
    </form>
  );
}

const sampleProducts = [
  { id: 'notebook', name: 'Notebook', price: 80 },
  { id: 'pen-set', name: 'Pen set', price: 45 },
  { id: 'desk-organizer', name: 'Desk organizer', price: 180 },
];

function StoreDemo() {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({});
  const visibleProducts = sampleProducts.filter((product) =>
    product.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  const cartTotal = sampleProducts.reduce(
    (total, product) => total + product.price * (cart[product.id] || 0),
    0,
  );

  function addToCart(productId) {
    setCart((currentCart) => ({
      ...currentCart,
      [productId]: (currentCart[productId] || 0) + 1,
    }));
  }

  return (
    <div className="project-store-demo">
      <label className="project-search">
        Search sample products
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Try “notebook”"
        />
      </label>
      <div className="project-product-list">
        {visibleProducts.length ? (
          visibleProducts.map((product) => (
            <article className="project-product" key={product.id}>
              <div>
                <strong>{product.name}</strong>
                <span>Sample price: {product.price.toFixed(2)}</span>
              </div>
              <button
                className="project-action project-action-secondary"
                type="button"
                onClick={() => addToCart(product.id)}
                aria-label={`Add ${product.name} to sample cart`}
              >
                Add
              </button>
            </article>
          ))
        ) : (
          <p className="project-empty">No sample products match your search.</p>
        )}
      </div>
      <div className="project-demo-result project-cart-summary" aria-live="polite">
        <strong>Sample cart</strong>
        <span>
          {cartCount} {cartCount === 1 ? 'item' : 'items'} · Total: {cartTotal.toFixed(2)}
        </span>
        {cartCount > 0 && (
          <button
            className="project-cart-clear"
            type="button"
            onClick={() => setCart({})}
          >
            Clear sample cart
          </button>
        )}
      </div>
    </div>
  );
}

export default ProjectShowcase;
