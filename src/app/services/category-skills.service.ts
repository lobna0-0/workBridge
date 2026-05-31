import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CategorySkillsService {
  private apiUrl = 'https://workbridge-back-end-production.up.railway.app/api/category-skills';

  constructor(private http: HttpClient) { }

  // Get all category-skills mappings
  getAllCategorySkills(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/all`);
  }

  // Assign skill to category
  assignSkillToCategory(categoryId: number, skillId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/assign`, { 
      category_id: categoryId, 
      skill_id: skillId 
    });
  }

  // Get skills in a category
  getSkillsByCategory(categoryId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/category/${categoryId}`);
  }

  // Remove skill from category
  removeSkillFromCategory(categoryId: number, skillId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${categoryId}/${skillId}`);
  }
}
