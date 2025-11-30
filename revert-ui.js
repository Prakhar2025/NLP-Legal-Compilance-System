// Quick UI Theme Toggle Script
// To revert to original design, run: node revert-ui.js

const fs = require('fs');

console.log('🔄 Reverting to original UI design...');

try {
  // Copy backup back to main file
  fs.copyFileSync('src/LegalComplianceMonitor_BACKUP.jsx', 'src/LegalComplianceMonitor.jsx');
  console.log('✅ Successfully reverted to original UI design!');
  console.log('🔄 Please refresh your browser to see the original design.');
} catch (error) {
  console.error('❌ Error reverting UI:', error.message);
  console.log('💡 Make sure you have the backup file: src/LegalComplianceMonitor_BACKUP.jsx');
}