import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useUser } from '../context/UserContext';
import { Navigate } from 'react-router-dom';
import { getTeams, getTeamStudents } from '../services/api';
import { getTopMatches } from '../services/teamMatching';
import { sortTeamsByCompatibility } from '../utils/teamIntelligence';
import { Users, Zap, Lock, Search } from 'lucide-react';
import TeamCard from '../components/cards/TeamCard';
import UserCard from '../components/cards/UserCard';
import TagInput from '../components/ui/TagInput';
import FormField from '../components/ui/FormField';

const fadeUp = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } };
const transition = { duration: 0.3, ease: [0, 0, 0.2, 1] };

// ── Page ───────────────────────────────────────────────────────────────────────
const FormTeams = () => {
  const { user } = useUser();
  const [skillTags, setSkillTags] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [tagsError, setTagsError] = useState('');
  const [allTeams, setAllTeams] = useState([]);
  const [allStudents, setAllStudents] = useState([]);

  useEffect(() => {
    getTeams().then(setAllTeams).catch(() => setAllTeams([]));
    getTeamStudents().then(setAllStudents).catch(() => setAllStudents([]));
  }, []);

  if (!user) return <Navigate to="/login" replace />;

  const canAccess = user.role === 'student';

  const teamsByCompatibility = useMemo(
    () => sortTeamsByCompatibility(skillTags, [...allTeams]),
    [skillTags, allTeams]
  );

  const handleJoinTeam = (team) => {
    if (!team || !team.email) return;
    const subject = `Join ${team.name}`;
    const body = `I want to join your team ${team.name}`;
    window.open(`mailto:${team.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_self');
  };

  const handleFindTeammates = (e) => {
    e.preventDefault();
    if (skillTags.length === 0) {
      setTagsError('Add at least one skill to find teammates.');
      return;
    }
    setTagsError('');
    setSearching(true);
    setHasSearched(true);
    const topMatches = getTopMatches(skillTags, allStudents, 6);
    setSuggestions(
      topMatches.map(({ student, matchingSkills, matchScorePercent }) => ({
        ...student, matchingSkills, matchCount: matchingSkills.length, matchScorePercent,
      }))
    );
    setSearching(false);
  };

  return (
    <>
      {/* Page header */}
      <motion.div {...fadeUp} transition={transition} className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display mb-1">
          Form Teams
        </h1>
        <p className="text-slate-400 text-sm">
          Enter your skills to find compatible teammates and open project teams.
        </p>
      </motion.div>

      {/* Access restricted */}
      {!canAccess ? (
        <motion.div
          {...fadeUp}
          transition={transition}
          className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-surfaceCard border border-slate-200 shadow-softCard py-16 px-8 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
            <Lock className="w-6 h-6 text-slate-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">Access Restricted</h3>
            <p className="text-sm text-slate-500 max-w-sm">
              This module is available for students only. Teaching staff and campus staff cannot form teams in this demo.
            </p>
          </div>
        </motion.div>
      ) : (
        <motion.div {...fadeUp} transition={{ ...transition, delay: 0.05 }} className="space-y-6">

          {/* Skill input */}
          <div className="rounded-2xl bg-surfaceCard border border-slate-200 shadow-softCard p-6">
            <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Zap className="w-4 h-4 text-accent" />
              Find Teammates
            </h2>
            <p className="text-xs text-slate-500 mb-4">Add your skills as tags — press Enter or comma to confirm each one</p>
            <form onSubmit={handleFindTeammates} className="space-y-3">
              <FormField
                htmlFor="skill-tags"
                error={tagsError}
                hint={skillTags.length > 0 ? `${skillTags.length} skill${skillTags.length !== 1 ? 's' : ''} added` : undefined}
              >
                <TagInput
                  id="skill-tags"
                  tags={skillTags}
                  onChange={(next) => { setSkillTags(next); setTagsError(''); }}
                  placeholder="e.g. React, Machine Learning, Python…"
                  error={!!tagsError}
                />
              </FormField>
              <button
                type="submit"
                disabled={searching || skillTags.length === 0}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-accent text-bg font-bold text-sm rounded-xl hover:opacity-90 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                <Zap className="w-4 h-4" />
                {searching ? 'Finding…' : 'Find Teammates'}
              </button>
            </form>
          </div>

          {/* Open teams */}
          <div className="rounded-2xl bg-surfaceCard border border-slate-200 shadow-softCard p-6">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-accent" />
                Open Teams
              </h2>
              <span className="text-xs text-slate-500">{teamsByCompatibility.length} teams</span>
            </div>
            <p className="text-xs text-slate-500 mb-5">Sorted by compatibility with your skills. Highlighted skills are your matches.</p>
            {teamsByCompatibility.length === 0 ? (
              <div className="py-10 text-center">
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No open teams available right now.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {teamsByCompatibility.map((team) => (
                  <TeamCard key={team.id} team={team} onJoin={handleJoinTeam} />
                ))}
              </div>

            )}
          </div>

          {/* Suggested teammates */}
          <div className="rounded-2xl bg-surfaceCard border border-slate-200 shadow-softCard p-6">
            <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Zap className="w-4 h-4 text-accent" />
              Suggested Teammates
            </h2>
            <p className="text-xs text-slate-500 mb-5">Top matches based on skill similarity (Jaccard scoring)</p>

            {!hasSearched ? (
              <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-xl">
                <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">Enter your skills above and click <strong>Find Teammates</strong></p>
              </div>
            ) : suggestions.length === 0 ? (
              <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-xl">
                <span className="text-3xl mb-3 block">🔍</span>
                <p className="text-sm text-slate-500">No matching teammates found for your skill set.</p>
                <p className="text-xs text-slate-400 mt-1">Try adding more skills to broaden the search.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {suggestions.map((student) => (
                  <UserCard
                    key={student.id}
                    user={student}
                    matchingSkills={student.matchingSkills}
                    matchScore={student.matchScorePercent}
                    allSkills={student.skills}
                    onEmail={(s) => {
                      if (!s || !s.email) return;
                      window.open(`mailto:${s.email}?subject=Team%20Up&body=Let%27s%20collaborate`, '_self');
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </>
  );
};

export default FormTeams;
