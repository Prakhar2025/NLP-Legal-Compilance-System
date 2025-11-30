#!/usr/bin/env python3
"""
Flask API Server for Legal Contract NLP Analysis
Connects Python NLP backend with React frontend
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
from python_nlp_demo import LegalNLPAnalyzer

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Initialize the NLP analyzer
analyzer = LegalNLPAnalyzer()

@app.route('/api/analyze', methods=['POST'])
def analyze_contract():
    """API endpoint for contract analysis"""
    try:
        data = request.get_json()
        contract_text = data.get('text', '')
        
        if not contract_text:
            return jsonify({'error': 'No contract text provided'}), 400
        
        # Analyze the contract using Python NLP
        report = analyzer.generate_report(contract_text)
        
        return jsonify({
            'success': True,
            'analysis': report
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Python NLP API is running'
    })

if __name__ == '__main__':
    print("Starting Python NLP API server...")
    print("React app can connect to: http://localhost:5000")
    app.run(debug=True, port=5000)