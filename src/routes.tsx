import type { RouteObject } from "react-router";
import App from "./App";

// Every page of the app is listed here, and only here. main.tsx builds the router from this
// array and exposes it as window.__baze.routes so the BAZE preview can list the pages.
// This app is a single screen: App renders at every address. To add a page, make App the
// shell (render <Outlet /> where the page goes) and list the pages as its children, e.g.
//   { element: <App />, children: [{ index: true, element: <Board /> }, { path: "stats", element: <Stats /> }] }
export const routes: RouteObject[] = [{ path: "*", element: <App /> }];
