import "./credits.css";

/** Shared credits for the project overview and viewer, without a network dependency. */
export function showCredits(): void {
  const dialog = document.querySelector<HTMLDialogElement>("#monty-credits") ?? document.createElement("dialog");
  if (!dialog.isConnected) {
    dialog.id = "monty-credits";
    dialog.setAttribute("aria-labelledby", "monty-credits-title");
    dialog.innerHTML = `
      <form method="dialog"><button class="credits-close" aria-label="Credits sluiten" autofocus>Sluiten</button></form>
      <img src="/app-icon.png" width="48" height="48" alt="" />
      <h2 id="monty-credits-title">Over Monty IFC Viewer</h2>
      <p>Gemaakt door <a href="https://github.com/piyton">Piet Mol</a>, onderdeel van de
        <a href="https://github.com/OpenAEC-Foundation">OpenAEC Foundation</a>.</p>
      <h3>Met bijdragen van</h3>
      <ul>
        <li><a href="https://github.com/DutchSailor">Maarten Vroegindeweij</a></li>
        <li><a href="https://github.com/JohnHeikens">John Heikens</a></li>
        <li><a href="https://github.com/mojtabakarimi">Mojtaba Karimi</a></li>
        <li><a href="https://github.com/boazeggs">boazeggs</a></li>
        <li><a href="https://github.com/Caspar97">Caspar</a></li>
        <li><a href="https://github.com/Dammis987">Dammis987</a></li>
      </ul>
      <p>Dank aan <a href="https://github.com/OpenAEC-Foundation/monty-ifc-viewer/graphs/contributors">alle bijdragers</a>.</p>
      <h3>Gebouwd met open source</h3>
      <p><a href="https://github.com/specklesystems/speckle-server/tree/2.25.4/packages/viewer">Speckle Viewer</a> (Apache-2.0),
        <a href="https://threejs.org/">Three.js</a> (MIT),
        <a href="https://vite.dev/">Vite</a> (MIT) en
        <a href="https://www.typescriptlang.org/">TypeScript</a> (Apache-2.0).</p>
      <p><a href="https://github.com/OpenAEC-Foundation/monty-ifc-viewer">Broncode</a> ·
        <a href="https://github.com/OpenAEC-Foundation/monty-ifc-viewer/blob/main/LICENSE.md">LGPL-3.0-only</a></p>
    `;
    dialog.addEventListener("click", event => {
      // Only a click outside the dialog's rectangle dismisses the backdrop.
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    document.body.appendChild(dialog);
  }
  if (!dialog.open) dialog.showModal();
}
