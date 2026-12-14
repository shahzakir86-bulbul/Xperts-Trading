export default async (req, context) => {
  try {
    // Yahan apna fuel rate logic ya external API fetch lagayein
    const data = {
      petrol: 258.0,
      diesel: 265.0,
      updatedAt: new Date().toISOString(),
    };

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Fuel rate load nahi ho saka" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
};
