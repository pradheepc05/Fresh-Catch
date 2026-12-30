import React, { useState } from 'react';
import { 
  Utensils, 
  Clock, 
  Users, 
  Flame, 
  ShoppingBag, 
  Check, 
  BookOpen, 
  ChefHat, 
  ArrowRight 
} from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { SEAFOOD_RECIPES, INITIAL_PRODUCTS } from '@fresh-catch/shared/constants/mockData';
import { SeafoodRecipe } from '@fresh-catch/shared/types';

export const CustomerRecipesView: React.FC = () => {
  const { addToCart, language, setActiveTab } = useCustomer();
  const [selectedRecipe, setSelectedRecipe] = useState<SeafoodRecipe>(SEAFOOD_RECIPES[0]);

  const mainProduct = INITIAL_PRODUCTS.find(p => p.id === selectedRecipe.mainSeafoodProductId) || INITIAL_PRODUCTS[0];

  return (
    <div className="space-y-8 pb-12 animate-fadeIn">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-[#15803D] to-[#14532D] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black uppercase text-emerald-100 tracking-wider">Coastal Kitchen Recipes</span>
          <h1 className="text-2xl sm:text-3xl font-black">Fresh Catch Coastal Recipes & Cooking Guides</h1>
          <p className="text-xs text-slate-200 mt-1">
            Master Chettinad, Malabar & Coastal Seafood delicacies with our step-by-step masterclass recipes!
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20 shrink-0">
          <ChefHat className="w-5 h-5 text-emerald-200" />
          <span className="text-xs font-extrabold">{SEAFOOD_RECIPES.length} Coastal Recipes</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Recipe Selector */}
        <div className="space-y-3 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 h-fit">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-700">
            Select Recipe
          </h3>

          <div className="space-y-3">
            {SEAFOOD_RECIPES.map(recipe => (
              <div
                key={recipe.id}
                onClick={() => setSelectedRecipe(recipe)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                  selectedRecipe.id === recipe.id
                    ? 'bg-[#15803D]/10 border-[#15803D] shadow-sm'
                    : 'border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
              >
                <img src={recipe.image} alt={recipe.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="text-[9px] font-extrabold uppercase text-[#15803D]">{recipe.difficulty}</span>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">{language === 'ta' ? recipe.titleTa : recipe.title}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                    <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> {recipe.cookTime}</span>
                    <span className="flex items-center gap-0.5"><Users className="w-3 h-3" /> {recipe.servings} Servings</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Recipe Details & Cooking Instructions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-700/80 space-y-6 shadow-sm">
            
            {/* Banner Image */}
            <div className="aspect-16/9 rounded-2xl overflow-hidden relative">
              <img src={selectedRecipe.image} alt={selectedRecipe.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="px-2.5 py-1 rounded-lg bg-[#15803D] text-[10px] font-bold uppercase tracking-wider">
                  {selectedRecipe.difficulty}
                </span>
                <h2 className="text-xl sm:text-2xl font-black mt-1">{language === 'ta' ? selectedRecipe.titleTa : selectedRecipe.title}</h2>
              </div>
            </div>

            {/* Quick Recipe Info Stats */}
            <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 text-center text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Prep Time</span>
                <strong className="text-slate-900 dark:text-white font-black">{selectedRecipe.prepTime}</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Cook Time</span>
                <strong className="text-[#15803D] font-black">{selectedRecipe.cookTime}</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Serves</span>
                <strong className="text-[#15803D] font-black">{selectedRecipe.servings} People</strong>
              </div>
            </div>

            {/* Main Seafood Ingredient Callout */}
            <div className="bg-gradient-to-r from-emerald-50 to-white dark:from-emerald-950/40 dark:to-emerald-950/20 p-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img src={mainProduct.images[0]} alt={mainProduct.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#15803D]">Main Ingredient Required</span>
                  <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">{mainProduct.name}</h4>
                  <span className="text-xs font-black text-[#15803D]">₹{mainProduct.sellingPrice} / kg</span>
                </div>
              </div>

              <button
                onClick={() => addToCart(mainProduct)}
                className="px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-black shadow-md flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Order Main Seafood</span>
              </button>
            </div>

            {/* Ingredients List */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#15803D]" />
                <span>Ingredients Checklist</span>
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300">
                {selectedRecipe.ingredients.map((ing, idx) => (
                  <li key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Step-by-Step Instructions */}
            <div className="space-y-3 pt-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#15803D]" />
                <span>Step-by-Step Cooking Guide</span>
              </h3>
              <ol className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
                {selectedRecipe.instructions.map((step, idx) => (
                  <li key={idx} className="flex gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800">
                    <span className="w-6 h-6 rounded-full bg-[#15803D] text-white font-black text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <p className="leading-relaxed mt-0.5">{step}</p>
                  </li>
                ))}
              </ol>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
