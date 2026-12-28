import { BrowserRouter } from "react-router-dom";
import AppContent from "./AppContent";

const App = () => (
  <BrowserRouter basename="/">
    <AppContent />
  </BrowserRouter>
);

export default App;
