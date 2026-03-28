# diagnostic_test.py
import sys
import os

# Add paths
current_dir = os.path.dirname(os.path.abspath(__file__))
summarization_dir = os.path.join(os.path.dirname(current_dir), 'SummarizationModel')
sys.path.insert(0, summarization_dir)

from LoadSummarizer import load_model
from model_classes import split_into_sentences
import numpy as np

def diagnostic_test():
    print("=" * 80)
    print("DIAGNOSTIC TEST FOR MODEL BEHAVIOR")
    print("=" * 80)
    
    # Load model
    model, preprocessor = load_model()
    
    if not model or not preprocessor:
        print("❌ Failed to load model")
        return
    
    # Test text - same one that's causing issues
    test_text = """The experience of sadness is a universal one, a fundamental part of the human condition that shapes our perspective and informs our understanding of the world. It is more than just a fleeting emotion; it is a profound state of being that can feel like a heavy cloak, muting the vibrant colors of life and hushing the cheerful melodies that once filled our days. While often perceived as a negative emotion to be avoided at all costs, sadness serves a crucial, albeit uncomfortable, purpose, providing an opportunity for introspection, growth, and a deeper connection to our own humanity.
When we are sad, the world slows down. The relentless forward momentum of daily life gives way to a quiet stillness. In this space, we are forced to confront our inner landscape, to sit with our thoughts and feelings without the usual distractions. This introspection can be painful, as we may uncover unresolved hurts, past disappointments, or silent fears. Yet, it is in this very vulnerability that we find the potential for healing. Sadness can act as a guide, pointing us toward the areas of our lives that require attention, care, and compassion. It is a signal that something is amiss, a call to mend a broken part of ourselves or to let go of something that no longer serves us.
The weight of being sad can also forge a powerful sense of empathy and connection with others. When we experience deep sorrow, we come to understand the quiet struggles that many people carry. It allows us to see beyond the surface and to offer a kindness that comes from a place of shared understanding. We learn that it is okay not to be okay, and in doing so, we create a space for others to be vulnerable as well. This shared vulnerability can break down the walls of isolation and build bridges of genuine human connection.
Ultimately, sadness is not a state to be permanently trapped in, but a temporary passage to a new understanding. It is a reminder that our hearts are capable of feeling deeply, and that this capacity for feeling—both joy and sorrow—is what makes us truly alive. To be sad is to be fully human, to acknowledge the complexities of our existence, and to embrace the full spectrum of emotions that life offers. It is a necessary part of the journey, and one that, when navigated with grace and self-compassion, can lead to a richer and more meaningful life."""
    
    print("📝 Test Text Analysis:")
    print(f"  Total characters: {len(test_text)}")
    print(f"  Total words: {len(test_text.split())}")
    
    # Split into sentences
    sentences = split_into_sentences(test_text)
    print(f"  Total sentences: {len(sentences)}")
    
    print("\n📋 Sentences:")
    for i, sent in enumerate(sentences):
        print(f"  [{i:2d}] {sent[:80]}{'...' if len(sent) > 80 else ''}")
    
    # Process sentences through preprocessor
    sentences_indices = []
    valid_sentences = []
    
    print("\n🔄 Preprocessing:")
    for i, sent in enumerate(sentences):
        try:
            indices = preprocessor.text_to_indices(sent)
            if len(indices) > 2:
                sentences_indices.append(indices)
                valid_sentences.append(sent)
                print(f"  [{i:2d}] ✓ {len(indices):3d} tokens: {sent[:60]}...")
            else:
                print(f"  [{i:2d}] ✗ {len(indices):3d} tokens: TOO SHORT")
        except Exception as e:
            print(f"  [{i:2d}] ❌ Error: {e}")
    
    if not sentences_indices:
        print("❌ No valid sentences for processing")
        return
    
    # Get model predictions
    print(f"\n🤖 Model Predictions for {len(sentences_indices)} sentences:")
    try:
        probabilities, _ = model.forward(sentences_indices, training=False)
        probabilities = np.array(probabilities, dtype=float)
        
        if probabilities.ndim == 0:
            probabilities = np.array([probabilities])
        elif len(probabilities.shape) > 1:
            probabilities = probabilities.flatten()
        
        print(f"  Raw probabilities shape: {probabilities.shape}")
        print(f"  Raw probabilities: {probabilities}")
        
        # Analyze probabilities
        print("\n📊 Sentence Importance Ranking:")
        sentence_scores = [(i, prob, valid_sentences[i][:60]) for i, prob in enumerate(probabilities)]
        sentence_scores.sort(key=lambda x: x[1], reverse=True)  # Sort by probability (highest first)
        
        for rank, (idx, prob, text) in enumerate(sentence_scores):
            print(f"  Rank {rank+1:2d}: Sentence {idx:2d} (prob={prob:.4f}): {text}...")
        
        # Test different selection strategies
        max_sentences = 3
        
        print(f"\n🎯 Selection Strategies for {max_sentences} sentences:")
        
        # Strategy 1: Current broken approach (first N sentences)
        first_n = list(range(min(max_sentences, len(valid_sentences))))
        print(f"  Strategy 1 (First N): {first_n}")
        
        # Strategy 2: Top N by probability
        top_indices = np.argsort(probabilities)[-max_sentences:]
        top_indices_sorted = sorted(top_indices)  # Maintain text order
        print(f"  Strategy 2 (Top by prob): {list(top_indices)} -> {top_indices_sorted} (text order)")
        
        # Strategy 3: Diverse selection
        diverse_indices = []
        text_length = len(valid_sentences)
        for i in range(max_sentences):
            segment_size = text_length // max_sentences
            segment_start = i * segment_size
            segment_end = min((i + 1) * segment_size, text_length)
            
            if segment_start < text_length:
                segment_probs = probabilities[segment_start:segment_end]
                if len(segment_probs) > 0:
                    best_in_segment = segment_start + np.argmax(segment_probs)
                    diverse_indices.append(best_in_segment)
        
        print(f"  Strategy 3 (Diverse): {diverse_indices}")
        
        # Generate summaries with each strategy
        print("\n📄 Generated Summaries:")
        
        # Strategy 1 result
        summary1 = '. '.join([valid_sentences[i] for i in first_n if i < len(valid_sentences)])
        if not summary1.endswith('.'):
            summary1 += '.'
        print(f"  Strategy 1 (First N):")
        print(f"    {summary1[:150]}...")
        
        # Strategy 2 result  
        summary2 = '. '.join([valid_sentences[i] for i in top_indices_sorted if i < len(valid_sentences)])
        if not summary2.endswith('.'):
            summary2 += '.'
        print(f"  Strategy 2 (Top by prob):")
        print(f"    {summary2[:150]}...")
        
        # Strategy 3 result
        summary3 = '. '.join([valid_sentences[i] for i in diverse_indices if i < len(valid_sentences)])
        if not summary3.endswith('.'):
            summary3 += '.'
        print(f"  Strategy 3 (Diverse):")
        print(f"    {summary3[:150]}...")
        
        # Check if they're the same
        print("\n🔍 Comparison:")
        print(f"  Strategy 1 == Strategy 2: {summary1 == summary2}")
        print(f"  Strategy 1 == Strategy 3: {summary1 == summary3}")
        print(f"  Strategy 2 == Strategy 3: {summary2 == summary3}")
        
        if summary1 == summary2:
            print("  ⚠️  WARNING: Top probability sentences are the same as first N sentences!")
            print("      This suggests the model is not properly ranking sentence importance.")
        
    except Exception as e:
        print(f"❌ Model forward pass failed: {e}")
        import traceback
        print(traceback.format_exc())

if __name__ == "__main__":
    diagnostic_test()