const root = document.querySelector<HTMLElement>('#app');

if (root === null) {
  throw new Error('RouteReady could not find the application root.');
}

const heading = document.createElement('h1');
heading.textContent = 'RouteReady';
root.replaceChildren(heading);
