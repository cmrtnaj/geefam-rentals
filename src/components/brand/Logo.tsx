/** The header logo and name, linking back to the top of the page. */
export function Logo() {
  return (
    <a className="brand" href="#home" aria-label="GeeFam Rentals home">
      <img className="brand-logo" src="logo.png" alt="" width="84" height="84" />
      <span>
        GeeFam <span style={{ fontWeight: 400, color: '#718077' }}>Rentals</span>
      </span>
    </a>
  );
}
