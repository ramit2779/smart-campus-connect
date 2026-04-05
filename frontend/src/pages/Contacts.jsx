import { useState } from 'react';
import { motion } from 'framer-motion';
import { useUser } from '../context/UserContext';
import { Navigate } from 'react-router-dom';
import UserCard from '../components/cards/UserCard';
import FormField from '../components/ui/FormField';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { Users, Search } from 'lucide-react';
import {
  CAMPUS_OPTIONS,
  COLLEGE_OPTIONS,
  DEPARTMENT_OPTIONS,
  FACULTY_TYPE_OPTIONS,
  DESIGNATION_OPTIONS,
} from '../data/contactsFilterOptions';

/**
 * Placeholder for faculty results. Real implementation will populate from backend.
 * Structure is database-ready: name, designation, department, campus, email, phone.
 */
const facultyData = [];

const Contacts = () => {
  const { user } = useUser();
  const [searchName, setSearchName] = useState('');
  const [selectedCampus, setSelectedCampus] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedFacultyType, setSelectedFacultyType] = useState('');
  const [selectedDesignation, setSelectedDesignation] = useState('');
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [filteredResults, setFilteredResults] = useState([]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Role-based: only students and teaching staff can access this module
  const canAccess = user.role === 'student' || user.role === 'teaching-staff';

  /**
   * Simulated search: name-based filtering plus dropdown filters.
   * Name filter: faculty.name (case-insensitive) must include searchName.
   * Dropdown filters: when selected, faculty field must match (combined with name).
   * Backend later: send searchName + dropdown values as query params; server returns filtered list.
   */
  const handleSearch = (e) => {
    e.preventDefault();
    const nameLower = searchName.trim().toLowerCase();
    let results = facultyData;
    if (nameLower) {
      results = results.filter((f) =>
        (f.name || '').toLowerCase().includes(nameLower),
      );
    }
    if (selectedCampus) {
      results = results.filter((f) => f.campus === selectedCampus);
    }
    if (selectedCollege) {
      results = results.filter((f) => f.college === selectedCollege);
    }
    if (selectedDepartment) {
      results = results.filter((f) => f.department === selectedDepartment);
    }
    if (selectedFacultyType) {
      results = results.filter((f) => f.facultyType === selectedFacultyType);
    }
    if (selectedDesignation) {
      results = results.filter((f) => f.designation === selectedDesignation);
    }
    setFilteredResults(results);
    setSearchPerformed(true);
  };


  if (!canAccess) {
    return (
      <>
        <div className="w-full max-w-6xl mx-auto p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-100 mb-2">College Staff Contacts</h2>
            <p className="text-gray-400">Search faculty and staff by campus, college, department.</p>
          </div>
          <div className="rounded-xl2 bg-surfaceCard shadow-softCard p-8 text-center transition-all duration-300">
            <h3 className="text-2xl font-semibold tracking-tight text-slate-900 mb-2">Access Restricted</h3>
            <p className="text-slate-700 text-sm">
              This module is available for students and teaching staff only.
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="mb-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display mb-1">Staff Contacts</h1>
          <p className="text-slate-400 text-sm">Search for faculty and staff by campus, department, or designation.</p>
        </div>
        <motion.section
          className="rounded-2xl bg-surfaceCard border border-slate-200 shadow-softCard p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
        >
          <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Search className="w-4 h-4 text-accent" />
            Search Faculty
          </h2>
          <form onSubmit={handleSearch} className="space-y-4">
            <FormField label="Name" htmlFor="search-name" hint="Search by faculty name (case-insensitive)">
              <Input
                id="search-name"
                type="text"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="Search faculty by name…"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Campus" htmlFor="filter-campus">
                <Select
                  id="filter-campus"
                  value={selectedCampus}
                  onChange={(e) => setSelectedCampus(e.target.value)}
                  placeholder="All campuses"
                >
                  {CAMPUS_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </Select>
              </FormField>

              <FormField label="College" htmlFor="filter-college">
                <Select
                  id="filter-college"
                  value={selectedCollege}
                  onChange={(e) => setSelectedCollege(e.target.value)}
                  placeholder="All colleges"
                >
                  {COLLEGE_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </Select>
              </FormField>

              <FormField label="Department" htmlFor="filter-dept">
                <Select
                  id="filter-dept"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  placeholder="All departments"
                >
                  {DEPARTMENT_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </Select>
              </FormField>

              <FormField label="Faculty Type" htmlFor="filter-type">
                <Select
                  id="filter-type"
                  value={selectedFacultyType}
                  onChange={(e) => setSelectedFacultyType(e.target.value)}
                  placeholder="All types"
                >
                  {FACULTY_TYPE_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </Select>
              </FormField>

              <FormField label="Designation" htmlFor="filter-designation" className="sm:col-span-2">
                <Select
                  id="filter-designation"
                  value={selectedDesignation}
                  onChange={(e) => setSelectedDesignation(e.target.value)}
                  placeholder="All designations"
                >
                  {DESIGNATION_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </Select>
              </FormField>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-bg font-bold text-sm rounded-xl hover:opacity-90 active:scale-[0.97] transition-all duration-200"
              >
                <Search className="w-4 h-4" />
                Search
              </button>
              {(searchName || selectedCampus || selectedCollege || selectedDepartment || selectedFacultyType || selectedDesignation) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchName('');
                    setSelectedCampus('');
                    setSelectedCollege('');
                    setSelectedDepartment('');
                    setSelectedFacultyType('');
                    setSelectedDesignation('');
                  }}
                  className="px-4 py-2.5 text-slate-500 text-sm font-medium rounded-xl hover:bg-slate-100 transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          </form>
        </motion.section>

        <motion.section
          className="rounded-2xl bg-surfaceCard border border-slate-200 shadow-softCard p-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
        >
          {!searchPerformed ? (
            <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-xl">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">Use filters above to search for faculty.</p>
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-xl">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No faculty found matching your criteria.</p>
              <p className="text-xs text-slate-400 mt-1">Try adjusting the filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredResults.map((faculty, index) => (
                <UserCard
                  key={faculty.id ?? index}
                  user={{
                    id: faculty.id,
                    name: faculty.name,
                    designation: faculty.designation,
                    department: faculty.department,
                    campus: faculty.campus,
                    email: faculty.email,
                    phone: faculty.phone,
                    faculty_type: faculty.facultyType,
                  }}
                  variant="faculty"
                  onEmail={() => {}}
                />
              ))}
            </div>
          )}
        </motion.section>
      </div>
    </>
  );
};

export default Contacts;
