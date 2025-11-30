#!/usr/bin/env python3
"""
Legal Contract NLP Analysis - Python Implementation
Demonstrates NLP techniques for legal document processing
"""

import re
import json
from collections import Counter
import nltk
from nltk.tokenize import word_tokenize, sent_tokenize
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt_tab')
except LookupError:
    nltk.download('punkt_tab')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

try:
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('wordnet')

class LegalNLPAnalyzer:
    def __init__(self):
        self.stop_words = set(stopwords.words('english'))
        self.lemmatizer = WordNetLemmatizer()
        
        # Legal compliance patterns (inspired by CUAD dataset)
        self.compliance_patterns = {
            'termination': [
                r'terminat\w+',
                r'end\s+of\s+agreement',
                r'expir\w+',
                r'breach\s+of\s+contract'
            ],
            'payment': [
                r'payment\s+terms',
                r'due\s+date',
                r'invoice\w*',
                r'fee\s+schedule',
                r'\$\d+(?:,\d{3})*(?:\.\d{2})?'
            ],
            'liability': [
                r'liabilit\w+',
                r'damages',
                r'indemnif\w+',
                r'limitation\s+of\s+liability'
            ],
            'confidentiality': [
                r'confidential\w*',
                r'non.?disclosure',
                r'proprietary\s+information',
                r'trade\s+secret\w*'
            ],
            'intellectual_property': [
                r'intellectual\s+property',
                r'copyright\w*',
                r'patent\w*',
                r'trademark\w*',
                r'IP\s+rights'
            ]
        }
    
    def preprocess_text(self, text):
        """Basic NLP preprocessing"""
        # Convert to lowercase
        text = text.lower()
        
        # Tokenize
        tokens = word_tokenize(text)
        
        # Remove stop words and punctuation
        tokens = [token for token in tokens if token.isalnum() and token not in self.stop_words]
        
        # Lemmatization
        tokens = [self.lemmatizer.lemmatize(token) for token in tokens]
        
        return tokens
    
    def analyze_compliance(self, contract_text):
        """Analyze contract for compliance areas using NLP techniques"""
        results = {}
        
        for category, patterns in self.compliance_patterns.items():
            matches = []
            for pattern in patterns:
                found = re.findall(pattern, contract_text, re.IGNORECASE)
                matches.extend(found)
            
            results[category] = {
                'matches': len(matches),
                'found_terms': list(set(matches)),
                'present': len(matches) > 0
            }
        
        return results
    
    def extract_entities(self, text):
        """Simple named entity extraction for legal documents"""
        # Extract dates
        date_pattern = r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\w+\s+\d{1,2},\s+\d{4}\b'
        dates = re.findall(date_pattern, text)
        
        # Extract monetary amounts
        money_pattern = r'\$\d+(?:,\d{3})*(?:\.\d{2})?'
        amounts = re.findall(money_pattern, text)
        
        # Extract potential party names (capitalized words)
        party_pattern = r'\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b'
        parties = re.findall(party_pattern, text)
        
        return {
            'dates': dates,
            'monetary_amounts': amounts,
            'potential_parties': parties[:10]  # Limit to first 10
        }
    
    def calculate_compliance_score(self, analysis_results):
        """Calculate overall compliance score"""
        total_categories = len(self.compliance_patterns)
        present_categories = sum(1 for result in analysis_results.values() if result['present'])
        
        return (present_categories / total_categories) * 100
    
    def generate_report(self, contract_text):
        """Generate comprehensive NLP analysis report"""
        # Preprocess text
        tokens = self.preprocess_text(contract_text)
        
        # Analyze compliance
        compliance_results = self.analyze_compliance(contract_text)
        
        # Extract entities
        entities = self.extract_entities(contract_text)
        
        # Calculate score
        compliance_score = self.calculate_compliance_score(compliance_results)
        
        # Generate report
        report = {
            'document_stats': {
                'total_words': len(contract_text.split()),
                'processed_tokens': len(tokens),
                'sentences': len(sent_tokenize(contract_text))
            },
            'compliance_analysis': compliance_results,
            'compliance_score': round(compliance_score, 2),
            'extracted_entities': entities,
            'recommendations': self._generate_recommendations(compliance_results)
        }
        
        return report
    
    def _generate_recommendations(self, compliance_results):
        """Generate recommendations based on analysis"""
        recommendations = []
        
        for category, result in compliance_results.items():
            if not result['present']:
                recommendations.append(f"Consider adding {category.replace('_', ' ')} clauses")
            elif result['matches'] < 2:
                recommendations.append(f"Enhance {category.replace('_', ' ')} provisions")
        
        return recommendations

def main():
    """Demonstrate the NLP analyzer"""
    # Sample contract text for testing
    sample_contract = """
    This Service Agreement is entered into on January 15, 2024, between Company A and Company B.
    
    Payment Terms: All invoices are due within 30 days of receipt. Late payments will incur a fee of $50.
    
    Termination: Either party may terminate this agreement with 30 days written notice.
    
    Confidentiality: Both parties agree to maintain confidentiality of all proprietary information.
    
    Liability: Company A's liability is limited to the amount paid under this agreement.
    
    The total contract value is $50,000 payable in monthly installments.
    """
    
    # Initialize analyzer
    analyzer = LegalNLPAnalyzer()
    
    # Generate report
    report = analyzer.generate_report(sample_contract)
    
    # Print results
    print("=== Legal Contract NLP Analysis Report ===\n")
    print(f"Document Statistics:")
    print(f"- Total Words: {report['document_stats']['total_words']}")
    print(f"- Processed Tokens: {report['document_stats']['processed_tokens']}")
    print(f"- Sentences: {report['document_stats']['sentences']}")
    
    print(f"\nCompliance Score: {report['compliance_score']}%\n")
    
    print("Compliance Analysis:")
    for category, result in report['compliance_analysis'].items():
        status = "✓ Present" if result['present'] else "✗ Missing"
        print(f"- {category.replace('_', ' ').title()}: {status} ({result['matches']} matches)")
    
    print(f"\nExtracted Entities:")
    for entity_type, entities in report['extracted_entities'].items():
        if entities:
            print(f"- {entity_type.replace('_', ' ').title()}: {entities}")
    
    print(f"\nRecommendations:")
    for rec in report['recommendations']:
        print(f"- {rec}")

if __name__ == "__main__":
    main()