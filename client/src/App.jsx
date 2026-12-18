import Header, { appName } from "./components/Header.jsx";

const App = () => {
  const stage = 1;
  const welcomeMessage = `Welcome to ${appName}`;

  return (
    <div className="app-shell">
      <Header title={welcomeMessage} />
      <main className="main-content">
        <p className="eyebrow">Stage {stage} · Project foundation</p>
        <h2>Your student management app starts here.</h2>
        <p className="description">
          The React client and Express server are ready to run independently.
          Student records and database features will be introduced in later
          stages.
        </p>
      </main>
    </div>
  );
};

export default App;

