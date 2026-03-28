import sys
import os
import traceback
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from datetime import datetime

current_file_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.dirname(current_file_dir) if 'Flask' in current_file_dir else current_file_dir
summarization_dir = os.path.join(backend_dir, 'SummarizationModel')

if summarization_dir not in sys.path:
    sys.path.insert(0, summarization_dir)

from model_classes import (
    ImprovedRNNEncoder,
    ImprovedExtractiveRNNSummarizer,
    ImprovedSentenceEncoder,
    ImprovedBinaryClassifier,
    TextPreprocessor
)
from LoadSummarizer import load_model, generate_summary, calculate_dynamic_summary_length


app = Flask(__name__)
CORS(
    app,
    origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175"
    ],
    supports_credentials=True
)


basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'instance', 'users.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'jwtsecret')

bcrypt = Bcrypt(app)
jwt = JWTManager(app)


try:
    from models import db
    db.init_app(app)

    from auth import auth, set_bcrypt_instance
    set_bcrypt_instance(bcrypt)
    app.register_blueprint(auth, url_prefix="/auth")

    with app.app_context():
        db.create_all()
    DB_AVAILABLE = True
    print(" Database setup successful")
except Exception as e:
    print(f" Warning: Database setup failed: {e}")
    DB_AVAILABLE = False


model, preprocessor = None, None
MODEL_AVAILABLE = False

try:
    print("Loading enhanced summarization model...")
    model, preprocessor = load_model()
    if model is not None and preprocessor is not None:
        MODEL_AVAILABLE = True
        print(" Enhanced model loaded successfully")
        print(f"  Model type: {type(model).__name__}")
        print(f"  Preprocessor type: {type(preprocessor).__name__}")
    else:
        print(" Model loading failed - None returned")
except Exception as e:
    print(f" Model loading failed: {e}")
    print(traceback.format_exc())


@app.route('/summarize', methods=['POST'])
def summarize_text():
    try:
        print("\n" + "="*60)
        print("ENHANCED SUMMARIZATION REQUEST")
        print("="*60)
        
        if not request.is_json:
            return jsonify({'error': 'Content-Type must be application/json'}), 400
        
        data = request.get_json()
        text = data.get('text', '').strip()
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
   
        max_sentences = data.get('max_sentences')
        threshold = data.get('threshold', 0.3)
        force_diversity = data.get('force_diversity', False)  
        
        print(f"Input text length: {len(text)} characters, {len(text.split())} words")
        print(f"Text preview: {text[:200]}{'...' if len(text) > 200 else ''}")
        
   
        if max_sentences is None:
            try:
                max_sentences = calculate_dynamic_summary_length(text)
                print(f" Dynamic max_sentences calculated: {max_sentences}")
            except Exception as e:
                print(f"Dynamic length calculation failed: {e}")
                word_count = len(text.split())
                sentences_count = len([s for s in text.split('.') if s.strip()])
                if sentences_count <= 3:
                    max_sentences = 1
                elif sentences_count <= 6:
                    max_sentences = 2
                elif sentences_count <= 12:
                    max_sentences = 3
                else:
                    max_sentences = max(3, min(5, sentences_count // 4))
                print(f" Fallback max_sentences: {max_sentences}")
        
        summary = None
        model_used = 'unknown'
        debug_info = {
            'model_available': MODEL_AVAILABLE,
            'model_loaded': model is not None,
            'preprocessor_loaded': preprocessor is not None,
            'model_type': type(model).__name__ if model else None,
            'force_diversity': force_diversity,
            'calculated_max_sentences': max_sentences
        }
        
  
        if MODEL_AVAILABLE and model and preprocessor:
            try:
                print(f" Attempting enhanced model summarization:")
                print(f"   - Max sentences: {max_sentences}")
                print(f"   - Threshold: {threshold}")
                print(f"   - Force diversity: {force_diversity}")
                
                summary = generate_summary(
                    model, text, preprocessor, 
                    max_sentences=max_sentences, 
                    threshold=threshold,
                    force_diversity=force_diversity
                )
                model_used = 'enhanced_trained_model'
                print(f"✓ Enhanced model summarization successful")
                print(f"   Summary length: {len(summary)} characters")
                
                if summary and len(summary.strip()) > 0:
                  
                    original_sentences = [s.strip() for s in text.split('.') if s.strip()]
                    summary_sentences = [s.strip() for s in summary.split('.') if s.strip()]
                    
                    debug_info.update({
                        'original_sentence_count': len(original_sentences),
                        'summary_sentence_count': len(summary_sentences),
                        'compression_ratio': len(summary) / len(text),
                        'summary_preview': summary[:100] + '...' if len(summary) > 100 else summary
                    })
                else:
                    print("✗ Model returned empty summary")
                    summary = None
                    
            except Exception as e:
                print(f"✗ Enhanced model summarization failed: {e}")
                print(f"Error traceback: {traceback.format_exc()}")
                model_used = 'fallback_after_model_error'
                summary = None
                debug_info['model_error'] = str(e)
        else:
            print(" Model not available, using enhanced fallback")
            model_used = 'no_model_available'
        

        if not summary or len(summary.strip()) == 0:
            print(" Using enhanced fallback summarization")
            try:
                sentences = [s.strip() for s in text.split('.') if s.strip()]
                print(f"Found {len(sentences)} sentences for enhanced fallback")
                
                if len(sentences) <= max_sentences:
                    summary = text.strip()
                    if not summary.endswith('.'):
                        summary += '.'
                elif len(sentences) == max_sentences + 1:
                    if len(sentences[-1]) < 20:  
                        summary = '. '.join(sentences[:-1]) + '.'
                    else:
                        summary = '. '.join(sentences[:max_sentences]) + '.'
                else:
                
                    selected_sentences = []
                    
                    if max_sentences >= 1:
                        selected_sentences.append(sentences[0])  
                    
                    if max_sentences >= 2:
                        if len(sentences) >= 3:
                           
                            mid_idx = len(sentences) // 2
                            selected_sentences.append(sentences[mid_idx])
                        else:
                            selected_sentences.append(sentences[-1])
                    
                    if max_sentences >= 3:
                        if len(sentences) >= 4:
                           
                            if len(sentences[-1]) > 15:
                                selected_sentences.append(sentences[-1])
                            else:
                               
                                selected_sentences.append(sentences[-2] if len(sentences) >= 2 else sentences[-1])
                        else:
                            selected_sentences.append(sentences[-1])
                    
                    
                    remaining_slots = max_sentences - len(selected_sentences)
                    used_indices = set()
                    if max_sentences >= 1:
                        used_indices.add(0)
                    if max_sentences >= 2:
                        used_indices.add(len(sentences) // 2 if len(sentences) >= 3 else len(sentences) - 1)
                    if max_sentences >= 3:
                        used_indices.add(len(sentences) - 1 if len(sentences) >= 4 else len(sentences) - 1)
                    
                    if remaining_slots > 0:
                     
                        available_indices = [i for i in range(len(sentences)) if i not in used_indices]
                        step = len(available_indices) // (remaining_slots + 1) if available_indices else 1
                        
                        for i in range(remaining_slots):
                            if i * step < len(available_indices):
                                idx = available_indices[i * step]
                                if sentences[idx] not in selected_sentences:
                                    selected_sentences.append(sentences[idx])
                    
                    summary = '. '.join(selected_sentences[:max_sentences])
                    if not summary.endswith('.'):
                        summary += '.'
                
                model_used += '_enhanced_fallback'
                print(f" Enhanced fallback summary generated: {len(summary)} characters")
                
            except Exception as fallback_error:
                print(f" Enhanced fallback failed: {fallback_error}")
                # Emergency simple fallback
                sentences = [s.strip() for s in text.split('.') if s.strip()]
                if sentences:
                    summary = '. '.join(sentences[:max_sentences]) + '.'
                else:
                    summary = text[:300] + "..." if len(text) > 300 else text
                model_used += '_emergency_truncation'
        
    
        if not summary or len(summary.strip()) == 0:
            summary = "Unable to generate meaningful summary from the provided text."
            model_used += '_total_failure'
            print("✗ Total failure - using error message")
        
        response_data = {
            'summary': summary.strip(),
            'model_used': model_used,
            'status': 'success',
            'original_length': len(text),
            'summary_length': len(summary.strip()),
            'sentences_requested': max_sentences,
            'compression_ratio': len(summary.strip()) / len(text) if len(text) > 0 else 0,
            'debug_info': debug_info
        }
        
        print(f" Enhanced response prepared:")
        print(f"   Summary length: {response_data['summary_length']}")
        print(f"   Compression ratio: {response_data['compression_ratio']:.3f}")
        print(f"   Model used: {response_data['model_used']}")
        print(f"   Preview: {summary[:100]}{'...' if len(summary) > 100 else ''}")
        print("="*60)
        
        return jsonify(response_data)
        
    except Exception as e:
        print(f"✗ Critical error in /summarize: {e}")
        print(f"Full traceback: {traceback.format_exc()}")
        return jsonify({
            'error': str(e), 
            'status': 'error',
            'message': 'An unexpected error occurred during enhanced summarization',
            'model_available': MODEL_AVAILABLE if 'MODEL_AVAILABLE' in globals() else False
        }), 500

@app.route('/summarize-diverse', methods=['POST'])
def summarize_diverse():
    """Special endpoint that forces diversity in sentence selection"""
    try:
        if not request.is_json:
            return jsonify({'error': 'Content-Type must be application/json'}), 400
        
        data = request.get_json()
        data['force_diversity'] = True  
        
        request._cached_json = data
        return summarize_text()
        
    except Exception as e:
        return jsonify({
            'error': str(e),
            'status': 'error',
            'message': 'Error in diverse summarization'
        }), 500

@app.route('/test-model', methods=['GET', 'POST'])
def test_model():
    """Enhanced test endpoint with multiple test cases"""
    try:
        print("\n" + "="*60)
        print("ENHANCED MODEL TEST REQUEST")
        print("="*60)
        
        if not MODEL_AVAILABLE or not model or not preprocessor:
            return jsonify({
                'status': 'no_model',
                'model_available': MODEL_AVAILABLE,
                'model_loaded': model is not None,
                'preprocessor_loaded': preprocessor is not None
            })
        
     
        test_cases = [
            {
                'name': 'Short Text',
                'text': 'This is a test sentence for model verification. This is another test sentence to ensure proper functionality.',
                'max_sentences': 1
            },
            {
                'name': 'Medium Text',
                'text': 'Artificial intelligence is rapidly transforming our world. Machine learning algorithms can now process vast amounts of data. Deep learning networks are becoming more sophisticated every day. These technologies have applications in healthcare, finance, and transportation. However, we must also consider the ethical implications of AI development.',
                'max_sentences': 2
            },
            {
                'name': 'Longer Text',
                'text': 'Climate change represents one of the most significant challenges facing humanity today. Rising global temperatures are causing widespread environmental disruption. Ice caps are melting at an unprecedented rate, leading to rising sea levels. Extreme weather events are becoming more frequent and severe. Many species are struggling to adapt to rapidly changing conditions. Scientists warn that immediate action is needed to prevent catastrophic consequences. Governments worldwide are implementing various policies to reduce carbon emissions. Renewable energy sources are becoming more cost-effective and widely adopted. Individual actions, while important, must be complemented by systemic changes. The transition to a sustainable future requires collaboration between nations, businesses, and communities.',
                'max_sentences': 3
            }
        ]
        
        results = []
        for test_case in test_cases:
            try:
                print(f"\n--- Testing: {test_case['name']} ---")
                summary = generate_summary(
                    model, test_case['text'], preprocessor, 
                    test_case['max_sentences'], 0.3
                )
                
                # Also test with forced diversity
                diverse_summary = generate_summary(
                    model, test_case['text'], preprocessor, 
                    test_case['max_sentences'], 0.3, force_diversity=True
                )
                
                result = {
                    'test_name': test_case['name'],
                    'original_length': len(test_case['text']),
                    'target_sentences': test_case['max_sentences'],
                    'summary': summary,
                    'summary_length': len(summary),
                    'diverse_summary': diverse_summary,
                    'diverse_length': len(diverse_summary),
                    'summaries_different': summary != diverse_summary,
                    'status': 'success'
                }
                results.append(result)
                print(f"✓ {test_case['name']}: Success")
                
            except Exception as e:
                result = {
                    'test_name': test_case['name'],
                    'error': str(e),
                    'status': 'failed'
                }
                results.append(result)
                print(f" {test_case['name']}: Failed - {e}")
        
        overall_status = 'success' if all(r['status'] == 'success' for r in results) else 'partial_success'
        
        return jsonify({
            'status': overall_status,
            'model_type': type(model).__name__,
            'preprocessor_type': type(preprocessor).__name__,
            'test_results': results,
            'total_tests': len(test_cases),
            'passed_tests': sum(1 for r in results if r['status'] == 'success')
        })
        
    except Exception as e:
        print(f"Critical test error: {e}")
        print(traceback.format_exc())
        return jsonify({
            'status': 'critical_error',
            'error': str(e),
            'traceback': traceback.format_exc()
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    try:
        health_status = {
            'status': 'healthy',
            'model_available': MODEL_AVAILABLE,
            'model_loaded': model is not None,
            'preprocessor_loaded': preprocessor is not None,
            'database_available': DB_AVAILABLE,
            'timestamp': datetime.now().isoformat(),
            'version': 'enhanced_v1.0'
        }
        return jsonify(health_status)
    except Exception as e:
        return jsonify({'status': 'unhealthy', 'error': str(e)}), 500

@app.route('/model-info', methods=['GET'])
def model_info():
    try:
        info = {
            'model_available': MODEL_AVAILABLE,
            'model_loaded': model is not None,
            'preprocessor_loaded': preprocessor is not None,
            'model_type': type(model).__name__ if model else None,
            'preprocessor_type': type(preprocessor).__name__ if _preprocessor else None,
            'version': 'enhanced'
        }
        
    
        if model:
            for attr in ['vocab_size', 'embed_dim', 'hidden_dim']:
                if hasattr(model, attr):
                    info[attr] = getattr(model, attr)
        
        return jsonify(info)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/analyze-text', methods=['POST'])
def analyze_text():
    """New endpoint to analyze text without summarizing"""
    try:
        if not request.is_json:
            return jsonify({'error': 'Content-Type must be application/json'}), 400
        
        data = request.get_json()
        text = data.get('text', '').strip()
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
       
        words = text.split()
        sentences = [s.strip() for s in text.split('.') if s.strip()]
        

        recommended_length = calculate_dynamic_summary_length(text)
        
        analysis = {
            'character_count': len(text),
            'word_count': len(words),
            'sentence_count': len(sentences),
            'avg_words_per_sentence': len(words) / len(sentences) if sentences else 0,
            'recommended_summary_sentences': recommended_length,
            'sentences_preview': sentences[:5] if len(sentences) > 5 else sentences
        }
        
        return jsonify({
            'status': 'success',
            'analysis': analysis
        })
        
    except Exception as e:
        return jsonify({
            'error': str(e),
            'status': 'error'
        }), 500


@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Route not found", "available_routes": [
        "/summarize", "/summarize-diverse", "/test-model", 
        "/health", "/model-info", "/analyze-text"
    ]}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500

@app.errorhandler(413)
def request_entity_too_large(error):
    return jsonify({"error": "Request too large - please reduce text size"}), 413

if __name__ == "__main__":
    print("\n" + "=" * 70)
    print("ENHANCED FLASK SERVER STARTUP SUMMARY")
    print("=" * 70)
    print(f"Database Available: {DB_AVAILABLE}")
    print(f"Enhanced Model Available: {MODEL_AVAILABLE}")
    print(f"Model Loaded: {model is not None}")
    print(f"Preprocessor Loaded: {preprocessor is not None}")
    if MODEL_AVAILABLE:
        print(f"Model Type: {type(model).__name__}")
        print(f"Preprocessor Type: {type(preprocessor).__name__}")
    print("=" * 70)
    print("Enhanced endpoints available:")
    print("  • POST /summarize - Standard summarization")
    print("  • POST /summarize-diverse - Force diverse sentence selection")
    print("  • GET/POST /test-model - Comprehensive model testing")
    print("  • GET /health - System health check")
    print("  • GET /model-info - Detailed model information")
    print("  • POST /analyze-text - Text analysis without summarization")
    print("=" * 70)
    print("Starting enhanced Flask server...")
    app.run(debug=True, host='127.0.0.1', port=5000)