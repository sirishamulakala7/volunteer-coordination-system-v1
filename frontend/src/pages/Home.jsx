import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12 lg:py-16 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              <span className="block">Ready to make an impact?</span>
              <span className="block text-indigo-600">Connect with local organizations.</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Volunteer opportunities matched by skills and location. Organizations can post events and manage applicants in one place.
            </p>
          </div>

          <div className="mt-8 flex lg:mt-0 lg:flex-shrink-0">
            <div className="inline-flex rounded-md shadow">
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Get started
              </Link>
            </div>
            <div className="ml-3 inline-flex rounded-md shadow">
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-white hover:bg-indigo-50"
              >
                Log in
              </Link>
            </div>
          </div>
        </div>

        <div className="pb-12 lg:pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900">Smart Matching</h3>
              <p className="mt-2 text-sm text-gray-600">Get recommended events based on skills + location.</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900">Realtime Updates</h3>
              <p className="mt-2 text-sm text-gray-600">Instant notifications for new events and applications.</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900">Simple Dashboards</h3>
              <p className="mt-2 text-sm text-gray-600">Post events, track applicants, and manage activity.</p>
            </div>
          </div>

          <div className="mt-10 bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-semibold text-gray-900">How it works</h3>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm font-semibold text-indigo-600">Step 1</p>
                <p className="mt-1 font-medium text-gray-900">Create an account</p>
                <p className="mt-1 text-sm text-gray-600">Choose Volunteer or Organization.</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-indigo-600">Step 2</p>
                <p className="mt-1 font-medium text-gray-900">Post or discover events</p>
                <p className="mt-1 text-sm text-gray-600">Organizations post. Volunteers see recommendations.</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-indigo-600">Step 3</p>
                <p className="mt-1 font-medium text-gray-900">Apply and coordinate</p>
                <p className="mt-1 text-sm text-gray-600">Apply with one click and get notified in realtime.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
