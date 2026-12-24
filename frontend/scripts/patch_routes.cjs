const fs = require('fs');

let content = fs.readFileSync('src/App.jsx', 'utf8');

content = content.replace(/path="\/dashboard\/student.*?" element=\{\s*<ProtectedRoute>/g, match => match.replace('<ProtectedRoute>', '<ProtectedRoute role="student">'));

content = content.replace(/path="\/dashboard\/instructor.*?" element=\{\s*<ProtectedRoute>/g, match => match.replace('<ProtectedRoute>', '<ProtectedRoute role="instructor">'));

content = content.replace(/path="\/dashboard\/admin.*?" element=\{\s*<ProtectedRoute>/g, match => match.replace('<ProtectedRoute>', '<ProtectedRoute role="admin">'));

fs.writeFileSync('src/App.jsx', content);
console.log('App.jsx patched!');
