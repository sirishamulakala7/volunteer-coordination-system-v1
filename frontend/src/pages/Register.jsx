import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'volunteer',
    orgName: '',
    skills: '',
    location: ''
  });
  
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSubmit = {
        ...formData,
        skills:
          formData.role === 'volunteer'
            ? formData.skills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : []
      };
      await register(dataToSubmit);
      navigate('/');
    } catch (err) {
      alert(err?.response?.data?.msg || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">Create an account</h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          
          <div className="flex justify-center space-x-4 mb-4">
            <label className="flex items-center">
              <input type="radio" name="role" value="volunteer" checked={formData.role === 'volunteer'} onChange={handleChange} className="mr-2" /> Volunteer
            </label>
            <label className="flex items-center">
              <input type="radio" name="role" value="organization" checked={formData.role === 'organization'} onChange={handleChange} className="mr-2" /> Organization
            </label>
          </div>

          <div className="space-y-4">
            <input name="name" type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Full Name" onChange={handleChange} />
            <input name="email" type="email" required className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Email address" onChange={handleChange} />
            <input name="password" type="password" required className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Password" onChange={handleChange} />
            
            {formData.role === 'organization' && (
              <input name="orgName" type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Organization Name" onChange={handleChange} />
            )}

            {formData.role === 'volunteer' && (
              <>
               <input name="location" type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Location City" onChange={handleChange} />
               <input name="skills" type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Skills (comma separated, e.g. Teaching, Cooking)" onChange={handleChange} />
              </>
            )}
          </div>

          <div>
            <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Register
            </button>
          </div>
        </form>
        <div className="text-center">
            <Link to="/login" className="text-indigo-600 hover:text-indigo-500 text-sm">Already have an account? Sign in.</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
