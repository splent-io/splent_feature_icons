// Entry point of splent_feature_icons's bundle. The SPLENT toolchain builds it
// from frontend/package.json into assets/dist/icons.bundle.js:
//
//   splent feature:compile icons            # once, in development mode
//   splent feature:compile icons --watch    # again on every change
//
// Import what frontend/package.json declares. A dependency goes there with
//
//   splent feature:npm icons install <package>
//
// and Bootstrap, which the shell provides, as a peerDependency instead.
//
// Load the bundle from the template that needs it:
//
//   <script src="{{ url_for('icons.assets', subfolder='dist', filename='icons.bundle.js') }}" nonce="{{ csp_nonce() }}"></script>
