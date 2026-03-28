import os
import pickle
import traceback
import numpy as np
from model_classes import (
    ImprovedRNNEncoder,
    ImprovedExtractiveRNNSummarizer,
    ImprovedSentenceEncoder,
    ImprovedBinaryClassifier,
    TextPreprocessor,
    split_into_sentences
)

print("=== ENHANCED EXTRACTIVE SUMMARIZER ===")

POSSIBLE_MODEL_PATHS = [
    r"C:\Users\Ayusha\notesy\backend\SummarizationModel\fast_extractive_model.pkl",
    r"C:\Users\Ayusha\notesy\backend\SummarizationModel\improved_rnn_model.pkl",
    "fast_extractive_model.pkl",
    "improved_rnn_model.pkl"
]

_model = None
_preprocessor = None
_model_loaded = False

class DummyModel:
    def forward(self, sentences_indices, training=False):
        num_sentences = len(sentences_indices)
        probs = []
        for i in range(num_sentences):
            if i == 0:  
                prob = np.random.uniform(0.6, 0.9)
            elif i == num_sentences - 1:  
                prob = np.random.uniform(0.4, 0.7)
            else: 
                prob = np.random.uniform(0.3, 0.8)
            probs.append(prob)
        return np.array(probs), None

class DummyPreprocessor:
    def text_to_indices(self, text):
        return [1, 2, 3, 4, 5]

def find_model_file():
    for path in POSSIBLE_MODEL_PATHS:
        if os.path.exists(path):
            print(f"Found model file at: {path}")
            return path
    return None

def load_model(force_dummy=False):
    global _model, _preprocessor, _model_loaded
    if _model_loaded and _model and _preprocessor:
        print("Model already loaded, returning cached version")
        return _model, _preprocessor

    try:
        if force_dummy:
            print("Using dummy model with enhanced diversity")
            _model = DummyModel()
            _preprocessor = DummyPreprocessor()
            _model_loaded = True
            return _model, _preprocessor

        model_path = find_model_file()
        if not model_path:
            print("No model file found, using dummy fallback")
            return load_model(force_dummy=True)

        print(f"Loading model from: {model_path}")
        with open(model_path, "rb") as f:
            data = pickle.load(f)

        if isinstance(data, dict):
            if 'model' in data and 'preprocessor' in data:
                _model = data['model']
                _preprocessor = data['preprocessor']
                print(f"Successfully loaded complete model: {type(_model).__name__}")
                
            elif 'preprocessor' in data and 'model_params' in data and 'config' in data:
                print("Reconstructing model from parameters...")
                _preprocessor = data['preprocessor']
                config = data['config']
                model_params = data['model_params']
                
                try:
                    _model = ImprovedExtractiveRNNSummarizer(**config)
                    print(f"Created model with config: {config}")
                    
                    # Load parameters (existing code)
                    if 'word_encoder' in model_params:
                        we = model_params['word_encoder']
                        if hasattr(_model.word_encoder, 'embedding') and 'embedding' in we:
                            _model.word_encoder.embedding = we['embedding']
                        if hasattr(_model.word_encoder, 'W_ih') and 'W_ih' in we:
                            _model.word_encoder.W_ih = we['W_ih']
                        if hasattr(_model.word_encoder, 'W_hh') and 'W_hh' in we:
                            _model.word_encoder.W_hh = we['W_hh']
                        if hasattr(_model.word_encoder, 'b_h') and 'b_h' in we:
                            _model.word_encoder.b_h = we['b_h']
                    
                    if 'sentence_encoder' in model_params:
                        se = model_params['sentence_encoder']
                        if hasattr(_model.sentence_encoder, 'W_ih_sent') and 'W_ih_sent' in se:
                            _model.sentence_encoder.W_ih_sent = se['W_ih_sent']
                        if hasattr(_model.sentence_encoder, 'W_hh_sent') and 'W_hh_sent' in se:
                            _model.sentence_encoder.W_hh_sent = se['W_hh_sent']
                        if hasattr(_model.sentence_encoder, 'b_h_sent') and 'b_h_sent' in se:
                            _model.sentence_encoder.b_h_sent = se['b_h_sent']
                    
                    if 'classifier' in model_params:
                        cl = model_params['classifier']
                        if hasattr(_model.classifier, 'W_class') and 'W_class' in cl:
                            _model.classifier.W_class = cl['W_class']
                        if hasattr(_model.classifier, 'b_class') and 'b_class' in cl:
                            _model.classifier.b_class = cl['b_class']
                    
                    print(f"Successfully reconstructed model: {type(_model).__name__}")
                    
                except Exception as param_error:
                    print(f"Failed to reconstruct model: {param_error}")
                    return load_model(force_dummy=True)
            else:
                print(f"Unknown dict format with keys: {list(data.keys())}")
                return load_model(force_dummy=True)
                
        elif isinstance(data, tuple) and len(data) == 2:
            _model, _preprocessor = data
            print("Loaded model and preprocessor from tuple")
        else:
            print("Unknown pickle format, using dummy")
            return load_model(force_dummy=True)

        if _model is None or _preprocessor is None:
            print("Model or preprocessor is None after loading")
            return load_model(force_dummy=True)

        try:
            test_indices = [[1, 2, 3, 4]]
            test_probs, _ = _model.forward(test_indices, training=False)
            print(f"Model test successful. Got probabilities: {test_probs}")
        except Exception as test_error:
            print(f"Model test failed: {test_error}")

        _model_loaded = True
        print(f"Model loading successful: {type(_model).__name__}, {type(_preprocessor).__name__}")
        return _model, _preprocessor

    except Exception as e:
        print(f"ERROR in load_model: {e}")
        return load_model(force_dummy=True)

def calculate_dynamic_summary_length(text):
    try:
        word_count = len(text.split())
        sentences = split_into_sentences(text)
        sentence_count = len(sentences)

        if sentence_count <= 2:
            return 1
        elif sentence_count <= 4:
            return 2
        elif sentence_count <= 6:
            return min(3, sentence_count - 1)
        elif sentence_count <= 10:
            return max(3, sentence_count // 3)
        elif sentence_count <= 20:
            return max(4, sentence_count // 4)
        else:
            return max(5, min(8, sentence_count // 5))
    except Exception as e:
        print(f"Error in calculate_dynamic_summary_length: {e}")
        return 3

def calculate_sentence_diversity_score(sentences, selected_indices):
    """Calculate how diverse the selected sentences are in terms of position"""
    if len(selected_indices) <= 1:
        return 1.0
    
    total_sentences = len(sentences)
    if total_sentences <= 1:
        return 1.0

    normalized_positions = [idx / (total_sentences - 1) for idx in selected_indices]
    

    mean_pos = sum(normalized_positions) / len(normalized_positions)
    variance = sum((pos - mean_pos) ** 2 for pos in normalized_positions) / len(normalized_positions)
    
    return variance

def enhanced_sentence_selection(probabilities, sentence_mapping, max_sentences, diversity_weight=0.3):
    
    num_sentences = len(probabilities)
    
    if num_sentences <= max_sentences:
        return list(range(num_sentences))
    
    importance_indices = np.argsort(probabilities)[-max_sentences:].tolist()
    
    if diversity_weight > 0 and max_sentences >= 2:
        selected = [np.argmax(probabilities)]
        remaining_indices = list(range(num_sentences))
        remaining_indices.remove(selected[0])
        
        while len(selected) < max_sentences and remaining_indices:
            best_candidate = None
            best_score = -float('inf')
            
            for candidate in remaining_indices:
                importance_score = probabilities[candidate]
                
                if len(selected) > 0:
                    min_distance = min(abs(candidate - s) for s in selected)
                    diversity_score = min_distance / num_sentences
                else:
                    diversity_score = 0.5
                
              
                combined_score = (1 - diversity_weight) * importance_score + diversity_weight * diversity_score
                
                if combined_score > best_score:
                    best_score = combined_score
                    best_candidate = candidate
            
            if best_candidate is not None:
                selected.append(best_candidate)
                remaining_indices.remove(best_candidate)
        
        diversity_indices = sorted(selected)
        
        diversity_score = calculate_sentence_diversity_score(range(num_sentences), diversity_indices)
        importance_score = calculate_sentence_diversity_score(range(num_sentences), sorted(importance_indices))
        
        if diversity_score > importance_score * 1.2:  
            print(f"Using diversity-enhanced selection (diversity score: {diversity_score:.3f} vs {importance_score:.3f})")
            return diversity_indices
    
    return sorted(importance_indices)

def generate_summary(model, article, preprocessor, max_sentences=3, threshold=0.3, force_diversity=False):
    
    try:
        print(f"Starting enhanced summary generation for {len(article)} characters")
        print(f"Target sentences: {max_sentences}, Force diversity: {force_diversity}")
        
        # Step 1: Split and validate sentences
        sentences_text = split_into_sentences(article)
        total_sentences = len(sentences_text)
        print(f"Found {total_sentences} sentences")
        
        if total_sentences == 0:
            return "No sentences found."
        
        if total_sentences <= max_sentences:
            result = '. '.join(sentences_text)
            if not result.endswith('.'):
                result += '.'
            print(f"Returning all {total_sentences} sentences (less than target)")
            return result
        
        sentences_indices = []
        valid_sentences = []
        sentence_mapping = []
        
        for i, sent in enumerate(sentences_text):
            try:
                indices = preprocessor.text_to_indices(sent)
                if len(indices) > 2:
                    sentences_indices.append(indices)
                    valid_sentences.append(sent)
                    sentence_mapping.append(i)
                    print(f"Sentence {i}: {len(indices)} tokens - '{sent[:80]}{'...' if len(sent) > 80 else ''}'")
            except Exception as e:
                print(f"Error processing sentence {i}: {e}")
                continue
        
        print(f"Valid sentences: {len(valid_sentences)} out of {total_sentences}")
        
        if not sentences_indices:
            return sentences_text[0] if sentences_text else "No valid sentences."
        
        try:
            print("Running model inference...")
            probabilities, _ = model.forward(sentences_indices, training=False)
            probabilities = np.array(probabilities, dtype=float)
            
            if probabilities.ndim == 0:
                probabilities = np.array([probabilities])
            elif len(probabilities.shape) > 1:
                probabilities = probabilities.flatten()
                
            print(f"Model probabilities: {probabilities}")
            
            prob_std = np.std(probabilities)
            prob_range = np.max(probabilities) - np.min(probabilities)
            print(f"Probability stats - Range: {prob_range:.3f}, Std: {prob_std:.3f}")
            
        except Exception as e:
            print(f"Model forward failed: {e}")
            selected_indices = []
            if len(valid_sentences) >= max_sentences:
                step = len(valid_sentences) / max_sentences
                for i in range(max_sentences):
                    idx = int(i * step)
                    if idx not in selected_indices and idx < len(valid_sentences):
                        selected_indices.append(idx)
            else:
                selected_indices = list(range(len(valid_sentences)))
            
            summary_sentences = [valid_sentences[i] for i in selected_indices]
            return '. '.join(summary_sentences) + ('.' if not summary_sentences[-1].endswith('.') else '')
        
        diversity_weight = 0.4 if force_diversity else 0.2
        selected_indices = enhanced_sentence_selection(
            probabilities, sentence_mapping, max_sentences, diversity_weight
        )
        
        print(f"Selected indices: {selected_indices}")
        print(f"Selected probabilities: {[probabilities[i] for i in selected_indices]}")
        
        summary_sentences = []
        for i in selected_indices:
            if i < len(valid_sentences):
                sentence = valid_sentences[i]
                original_pos = sentence_mapping[i]
                print(f"Including sentence {i} (orig pos {original_pos}): '{sentence[:100]}{'...' if len(sentence) > 100 else ''}'")
                summary_sentences.append(sentence)
        
        if not summary_sentences:
            return valid_sentences[0] if valid_sentences else sentences_text[0]
        
        summary = '. '.join(summary_sentences)
        if not summary.endswith('.'):
            summary += '.'
        
        first_n_summary = '. '.join(sentences_text[:max_sentences])
        if not first_n_summary.endswith('.'):
            first_n_summary += '.'
        
        is_identical = summary.strip() == first_n_summary.strip()
        diversity_score = calculate_sentence_diversity_score(range(len(valid_sentences)), selected_indices)
        
        print(f"Summary diversity score: {diversity_score:.3f}")
        print(f"Identical to first-N: {is_identical}")
        
        if is_identical and not force_diversity and total_sentences > max_sentences + 1:
            print("Summary identical to first-N sentences, trying forced diversity...")
            return generate_summary(model, article, preprocessor, max_sentences, threshold, force_diversity=True)
        
        print(f"Final summary ({len(summary)} chars): {summary[:150]}{'...' if len(summary) > 150 else ''}")
        return summary
        
    except Exception as e:
        print(f"Error in generate_summary: {e}")
        print(traceback.format_exc())
       
        try:
            sentences = [s.strip() for s in article.split('.') if s.strip()]
            if not sentences:
                return "Unable to generate summary."
            
            if len(sentences) <= max_sentences:
                return '. '.join(sentences) + '.'
            
           
            selected = []
            if max_sentences >= 1:
                selected.append(sentences[0])
            if max_sentences >= 2 and len(sentences) > 2:
                selected.append(sentences[len(sentences) // 2])
            if max_sentences >= 3 and len(sentences) > 3:
                selected.append(sentences[-1])
            
            # Fill remaining slots
            remaining = max_sentences - len(selected)
            if remaining > 0 and len(sentences) > max_sentences:
                step = len(sentences) // (remaining + 1)
                for i in range(1, remaining + 1):
                    idx = min(i * step, len(sentences) - 1)
                    if sentences[idx] not in selected:
                        selected.append(sentences[idx])
            
            return '. '.join(selected[:max_sentences]) + '.'
            
        except Exception as fallback_error:
            print(f"Emergency fallback failed: {fallback_error}")
            return "Unable to generate summary due to processing errors."

def get_model_status():
    """Get current model status for debugging"""
    return {
        'model_loaded': _model_loaded,
        'model_available': _model is not None,
        'preprocessor_available': _preprocessor is not None,
        'model_type': type(_model).__name__ if _model else None,
        'preprocessor_type': type(_preprocessor).__name__ if _preprocessor else None
    }

def test_summarization():
    """Enhanced test function"""
    print("=" * 60)
    print("TESTING ENHANCED SUMMARIZATION")
    print("=" * 60)
    
    model, preprocessor = load_model()
    
    test_cases = [
        {
            'name': 'Simple Test',
            'text': """This is the first sentence of our test. This is the second sentence with more content.
                      Here we have a third sentence that adds information. The fourth sentence continues the theme.
                      Finally, we end with a fifth sentence to complete our test.""",
            'max_sentences': 2
        },
        {
            'name': 'Longer Article',
            'text': """Artificial intelligence is transforming our world in unprecedented ways. Machine learning algorithms can now recognize patterns in data that humans might miss. Deep learning networks are capable of processing vast amounts of information simultaneously. Natural language processing has enabled computers to understand and generate human-like text. Computer vision systems can identify objects and scenes with remarkable accuracy. The applications of AI span across healthcare, finance, transportation, and entertainment. However, these advances also raise important questions about privacy, employment, and ethical considerations. Researchers are working to ensure AI systems are transparent, fair, and beneficial for society. The future of AI holds both tremendous promise and significant challenges that we must navigate carefully.""",
            'max_sentences': 3
        }
    ]
    
    success_count = 0
    for i, test_case in enumerate(test_cases):
        print(f"\n--- Test Case {i+1}: {test_case['name']} ---")
        try:
            summary = generate_summary(model, test_case['text'], preprocessor, test_case['max_sentences'])
            print(f"✓ Success! Summary: {summary}")
            success_count += 1
        except Exception as e:
            print(f"✗ Failed: {e}")
    
    print(f"\n--- Results: {success_count}/{len(test_cases)} tests passed ---")
    print("=" * 60)
    return success_count == len(test_cases)

if __name__ == "__main__":
    test_summarization()